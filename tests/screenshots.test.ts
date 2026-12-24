import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import * as fs from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { MEDIA_TOOLS, executeMediaTool, buildMediaPreview, mediaRisk, mediaSeriesKey, type MediaContext } from '../src/tools/screenshots.js';
import { MEDIA_ASSETS, MEDIA_TARGETS, MEDIA_OPS, mediaOperation } from '../src/tools/media-catalog.js';
import { BODY_SCHEMAS } from '../src/generated/body-schemas.js';
import { validateBody } from '../src/core/validate.js';
import { AscApiError } from '../src/core/errors.js';

vi.mock('node:fs/promises', async (actual) => {
  const fs = await actual<typeof import('node:fs/promises')>();
  return { ...fs, open: vi.fn(fs.open), stat: vi.fn(fs.stat), readFile: vi.fn(fs.readFile) };
});

const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1, 2, 3, 4]);
const VIDEO = Buffer.from([0, 0, 0, 20, 0x66, 0x74, 0x79, 0x70, 0x71, 0x74, 0x20, 0x20]);
const link = (id: string) => ({ data: { id } });
const withIncludes = (row: any, query?: any) => {
  const copy = structuredClone(row);
  if (copy.relationships) copy.relationships = Object.fromEntries(Object.entries(copy.relationships).filter(([key]) => String(query?.include ?? '').split(',').includes(key)));
  return copy;
};
const pages = { version: 'loc', cpp: 'cpp-loc', ppo: 'ppo-loc', event: 'event-loc' } as const;
type Page = keyof typeof pages;
const pageArgs = (target: 'library' | Page) => ({ app: 'Example', target, ...(target === 'version' ? { locale: 'en-US' } : target !== 'library' ? { page_id: pages[target] } : {}) });
const imageRow = { type: 'appAssetLibraryImages', id: 'img', attributes: { fileName: 'hero.png', referenceName: 'Hero image', state: 'COMPLETE', imageAsset: { width: 1200, height: 2400 } } };
const videoRow = { type: 'appAssetLibraryVideos', id: 'vid', attributes: { fileName: 'preview.mov', referenceName: 'Preview video', state: 'READY_FOR_REVIEW' } };
const placement = (target: Page, kind: 'image' | 'video', id = kind === 'image' ? 'pi' : 'pv') => ({
  type: 'appAssetLibraryPlacements', id, attributes: { placementType: kind === 'image' ? 'APP_SCREENSHOT' : 'APP_PREVIEW', placementGroup: 'phone', state: 'PARENT_APPROVED' },
  relationships: { [kind]: link(kind === 'image' ? 'img' : 'vid'), [MEDIA_TARGETS[target].relationship]: link(pages[target]) },
});

function fakeHttp(target: Page = 'version') {
  const rows = [placement(target, 'image'), placement(target, 'video')];
  const http = {
    get: vi.fn(async (path: string, query?: any): Promise<any> => {
      if (path === '/v1/apps') return { data: [{ id: 'app', attributes: { name: 'Example', bundleId: 'example.app' } }] };
      if (path === '/v1/apps/app/assetLibrary') return { data: { id: 'lib' } };
      if (path === '/v1/apps/app/appStoreVersions') return { data: [{ id: 'v1', attributes: { versionString: '3.0', platform: 'IOS', appStoreState: 'PREPARE_FOR_SUBMISSION' } }] };
      if (path === '/v1/appStoreVersions/v1/appStoreVersionLocalizations') return { data: [{ id: 'loc', attributes: { locale: 'en-US' } }] };
      if (path === '/v1/appStoreVersionLocalizations/loc') return { data: withIncludes({ id: 'loc', attributes: { locale: 'en-US' }, relationships: { appStoreVersion: link('v1') } }, query) };
      if (path === '/v1/appStoreVersions/v1') return { data: withIncludes({ id: 'v1', attributes: { versionString: '3.0', platform: 'IOS' }, relationships: { app: link('app') } }, query) };
      if (path === '/v1/appCustomProductPageLocalizations/cpp-loc') return { data: withIncludes({ id: 'cpp-loc', attributes: { locale: 'tr' }, relationships: { appCustomProductPageVersion: link('cpp-v') } }, query) };
      if (path === '/v1/appCustomProductPageVersions/cpp-v') return { data: withIncludes({ id: 'cpp-v', attributes: { version: '2', state: 'APPROVED' }, relationships: { appCustomProductPage: link('cpp') } }, query) };
      if (path === '/v1/appCustomProductPages/cpp') return { data: withIncludes({ id: 'cpp', attributes: { name: 'Summer' }, relationships: { app: link('app') } }, query) };
      if (path === '/v1/appStoreVersionExperimentTreatmentLocalizations/ppo-loc') return { data: withIncludes({ id: 'ppo-loc', attributes: { locale: 'en-US' }, relationships: { appStoreVersionExperimentTreatment: link('treatment') } }, query) };
      if (path === '/v1/appStoreVersionExperimentTreatments/treatment') return { data: withIncludes({ id: 'treatment', attributes: { name: 'Blue' }, relationships: { appStoreVersionExperimentV2: link('experiment') } }, query) };
      if (path === '/v2/appStoreVersionExperiments/experiment') return { data: withIncludes({ id: 'experiment', attributes: { name: 'Color', state: 'APPROVED' }, relationships: { app: link('app') } }, query) };
      if (path === '/v1/appEventLocalizations/event-loc') return { data: withIncludes({ id: 'event-loc', attributes: { locale: 'en-US' }, relationships: { appEvent: link('event') } }, query) };
      if (path === '/v1/apps/app/appEvents') return { data: [{ id: 'event', attributes: { referenceName: 'Launch event', eventState: 'PUBLISHED' } }] };
      if (path === '/v1/appAssetLibraries/lib/images' || path === '/v1/appAssetLibraries/lib/videos') {
        const row = path.endsWith('images') ? structuredClone(imageRow) : structuredClone(videoRow);
        const selected = !query?.['filter[id]'] || query['filter[id]'].split(',').includes(row.id);
        if (query?.include === 'placements') row.relationships = { placements: { data: selected ? [{ id: row.id === 'img' ? 'pi' : 'pv' }] : [] } };
        return { data: selected ? [row] : [], included: query?.include === 'placements' && selected ? [withIncludes(rows[row.id === 'img' ? 0 : 1], query)] : [] };
      }
      if (path === '/v1/appAssetLibraries/lib') return { data: { id: 'lib' } };
      if (path === '/v1/appAssetLibraryImages/img') return { data: structuredClone(imageRow) };
      if (path === '/v1/appAssetLibraryVideos/vid') return { data: structuredClone(videoRow) };
      if (path === '/v1/appAssetLibraryPlacements/pi' || path === '/v1/appAssetLibraryPlacements/pv') return { data: withIncludes(rows.find((p) => path.endsWith(p.id)), query) };
      if (path === '/v1/appAssetLibraryImages/img/placements') return { data: [rows[0]] };
      if (path === '/v1/appAssetLibraryVideos/vid/placements') return { data: [rows[1]] };
      if (path.endsWith('/placements')) return { data: rows.map((row) => withIncludes(row, query)), included: [structuredClone(imageRow), structuredClone(videoRow)] };
      if (path === '/v1/appAssetLibraryRefData' || path === '/v1/appAssetLibraryRefData/ref') return { data: path.endsWith('/ref') ? { id: 'ref', attributes: { features: ['APP_STORE_VERSIONS', 'CUSTOM_PRODUCT_PAGES', 'PRODUCT_PAGE_OPTIMIZATIONS', 'IN_APP_EVENTS'].map((featureId) => ({ featureId, placementPolicies: [{ placementType: 'APP_SCREENSHOT', groupLimits: [{ groupIds: ['phone'], maxCount: 10 }] }] })), placementTypes: [{ placementTypeId: 'APP_SCREENSHOT', acceptsAssetCategories: ['APP_SCREENSHOTS_AND_PREVIEWS'], specMappings: [{ placementGroupId: 'phone', specs: ['phone'] }] }], imageSpecs: [{ specId: 'phone', maxFileSize: 1000000, dimensions: { minWidth: 1200 } }], videoSpecs: [{ specId: 'phone-video', maxFileSize: 500000000 }] } } : [{ id: 'ref', attributes: { features: ['APP_STORE_VERSIONS', 'CUSTOM_PRODUCT_PAGES', 'PRODUCT_PAGE_OPTIMIZATIONS', 'IN_APP_EVENTS'].map((featureId) => ({ featureId, placementPolicies: [{ placementType: 'APP_SCREENSHOT', groupLimits: [{ groupIds: ['phone'], maxCount: 10 }] }] })), placementTypes: [{ placementTypeId: 'APP_SCREENSHOT', acceptsAssetCategories: ['APP_SCREENSHOTS_AND_PREVIEWS'], specMappings: [{ placementGroupId: 'phone', specs: ['phone'] }] }], imageSpecs: [{ specId: 'phone', maxFileSize: 1000000, dimensions: { minWidth: 1200 } }], videoSpecs: [{ specId: 'phone-video', maxFileSize: 500000000 }] } }] };
      throw new Error(`Unexpected GET ${path}`);
    }),
    post: vi.fn(async (path: string, body: any) => path === '/v1/appAssetLibraryPlacements' ? { data: { id: 'placed', attributes: { state: 'ASSET_PROCESSING' } } } : { data: { id: 'new', attributes: { uploadOperations: [{ method: 'PUT', url: 'https://upload.invalid/part', offset: 0, length: body.data.attributes?.fileSize ?? 12 }] } } }),
    patch: vi.fn(async () => ({ data: { id: 'new', attributes: { state: 'UPLOAD_COMPLETE' } } })),
    delete: vi.fn(async () => undefined), uploadAssetPart: vi.fn(async () => undefined),
  };
  return http;
}
const context = (http: ReturnType<typeof fakeHttp>, options = {}): MediaContext => ({ http: http as any, ...options });
let dir: string, file: string;
beforeEach(async () => { dir = await fs.mkdtemp(join(tmpdir(), 'heimdall-media-')); file = join(dir, 'hero.png'); await fs.writeFile(file, PNG); });
afterEach(async () => { vi.restoreAllMocks(); await fs.rm(dir, { recursive: true, force: true }); });

for (const target of ['library', 'version', 'cpp', 'ppo', 'event'] as const) {
  describe(`media on ${target}`, () => {
    const args = pageArgs(target);
    it('lists image and video IDs, states, placements and reference count/size limits', async () => {
      const http = fakeHttp(target === 'library' ? 'version' : target);
      const result: any = await executeMediaTool('media__list', args, context(http));
      expect(result.assets.map((a: any) => a.id)).toEqual(['img', 'vid']);
      expect(result.assets[0]).toMatchObject({ name: 'Hero image', state: 'COMPLETE', width: 1200 });
      expect(result.assets[1].placements[0]).toMatchObject({ id: 'pv', assetId: 'vid', pageId: pages[target === 'library' ? 'version' : target] });
      if (target !== 'library') expect(result.pages[0].sets.map((s: any) => s.kind)).toEqual(['image', 'video']);
      const feature = { version: 'APP_STORE_VERSIONS', cpp: 'CUSTOM_PRODUCT_PAGES', ppo: 'PRODUCT_PAGE_OPTIMIZATIONS', event: 'IN_APP_EVENTS' }[target as Page];
      expect(result.limits[0].policies.map((p: any) => p.feature)).toEqual(feature ? [feature] : ['APP_STORE_VERSIONS', 'CUSTOM_PRODUCT_PAGES', 'PRODUCT_PAGE_OPTIMIZATIONS', 'IN_APP_EVENTS']);
      expect(result.limits[0].policies[0]).toMatchObject({ placementType: 'APP_SCREENSHOT', maxCount: 10,
        categories: ['APP_SCREENSHOTS_AND_PREVIEWS'], groups: [{ id: 'phone', sizes: ['1200–*x* ≤976 KB'] }] });
      if (target === 'library') {
        expect(result.assets[0].placements[0]).toMatchObject({ pageId: 'loc', target: 'version' });
        expect(http.get.mock.calls.filter(([p]) => p.endsWith('/img/placements') || p.endsWith('/vid/placements'))).toHaveLength(2);
      }
      expect(http.get.mock.calls.some(([p]) => /appScreenshot|appPreview|appEventScreenshot|appEventVideo/.test(p))).toBe(false);
    });
    it.each(['image', 'video'] as const)('uploads a %s via reserve/bytes/commit and optional placement', async (kind) => {
      await fs.writeFile(file, kind === 'video' ? VIDEO : PNG);
      const http = fakeHttp(target === 'library' ? 'version' : target);
      const result: any = await executeMediaTool('media__upload', { ...args, file_path: file, category: 'APP_SCREENSHOTS_AND_PREVIEWS', ...(target === 'library' ? {} : { placement_type: kind === 'image' ? 'APP_SCREENSHOT' : 'APP_PREVIEW' }) }, context(http));
      expect(result.ok).toBe(true);
      expect(http.uploadAssetPart.mock.calls[0][1]).toEqual(kind === 'video' ? VIDEO : PNG);
      expect(http.patch.mock.calls[0][0]).toBe(kind === 'image' ? '/v1/appAssetLibraryImages/new' : '/v1/appAssetLibraryVideos/new');
      expect(http.post.mock.calls).toHaveLength(target === 'library' ? 1 : 2);
      if (target !== 'library') expect(http.post.mock.calls[1][1].data.relationships[MEDIA_TARGETS[target].relationship].data.id).toBe(pages[target]);
      // Check every sent body against the same generated catalog the raw tools use.
      for (const [path, body] of [...http.post.mock.calls, ...http.patch.mock.calls] as any[]) {
        const operation = path.endsWith('/new') ? MEDIA_ASSETS[kind].update : path.endsWith('Placements') ? MEDIA_OPS.placement : MEDIA_ASSETS[kind].create;
        expect(validateBody(BODY_SCHEMAS[mediaOperation(operation).bodyRef!], body)).toEqual([]);
      }
    });
    if (target !== 'library') it('takes the category from placement_type when it is left out', async () => {
      await fs.writeFile(file, PNG);
      const http = fakeHttp(target);
      await executeMediaTool('media__upload', { ...args, file_path: file, placement_type: 'APP_SCREENSHOT' }, context(http));
      expect(http.post.mock.calls[0][1].data.attributes.category).toBe('APP_SCREENSHOTS_AND_PREVIEWS');
    });
    if (target === 'library') it('still asks for the category of a library-only upload', async () => {
      await fs.writeFile(file, PNG);
      await expect(executeMediaTool('media__upload', { ...args, file_path: file }, context(fakeHttp()))).rejects.toThrow(/category/);
      await expect(executeMediaTool('media__upload', { ...args, file_path: file, placement_type: 'APP_SCREENSHOT' }, context(fakeHttp()))).rejects.toThrow(/page target/);
    });
    it('deletes only owned files/placements and names the target in the preview', async () => {
      const http = fakeHttp(target === 'library' ? 'version' : target);
      const request = { ...args, ...(target === 'library' ? { asset_ids: ['img', 'vid'] } : { placement_ids: ['pi', 'pv'] }) };
      const preview = await buildMediaPreview('media__delete', request, http as any);
      expect(preview.strong).toBe(true); expect(preview.message).toContain('Hero image'); expect(preview.message).toContain('Preview video');
      if (target === 'library') expect(preview.dialog).toEqual({ title: 'Delete 2 files from the media library?', body: 'Example · media library\n\nHero image, Preview video\nAlso taken off the page that uses them.\n\nDeleted files can’t be recovered.', action: 'Delete' });
      expect(preview.message).toContain(target === 'library' ? 'asset library' : pages[target]);
      if (target === 'library') expect(preview.message).toMatch(/Hero image \[img\]: IOS version 3.0[\s\S]*Preview video \[vid\]: IOS version 3.0/);
      const result: any = await executeMediaTool('media__delete', request, context(http, { approvedPlanFingerprint: preview.planFingerprint }));
      expect(result.succeeded).toHaveLength(2); expect(http.delete).toHaveBeenCalledTimes(2);
      expect(http.delete.mock.calls[0][0]).toBe(target === 'library' ? '/v1/appAssetLibraryImages/img' : '/v1/appAssetLibraryPlacements/pi');
    });
    it('rejects one foreign ID before deleting anything', async () => {
      const http = fakeHttp(target === 'library' ? 'version' : target);
      await expect(executeMediaTool('media__delete', { ...args, ...(target === 'library' ? { asset_ids: ['img', 'foreign'] } : { placement_ids: ['pi', 'foreign'] }) }, context(http))).rejects.toThrow(/Nothing was changed/);
      expect(http.delete).not.toHaveBeenCalled();
    });
    it('reports partial deletion without discarding successful IDs', async () => {
      const http = fakeHttp(target === 'library' ? 'version' : target);
      http.delete.mockRejectedValueOnce(new AscApiError('In use', 409));
      const result: any = await executeMediaTool('media__delete', { ...args, ...(target === 'library' ? { asset_ids: ['img', 'vid'] } : { placement_ids: ['pi', 'pv'] }) }, context(http));
      expect(result.ok).toBe(false); expect(result.succeeded).toHaveLength(1); expect(result.failed[0]).toMatchObject({ name: 'Hero image', error: 'In use' });
    });
    it.each(['rename', 'poster', 'archive'] as const)('supports %s with checked library ownership', async (action) => {
      const http = fakeHttp(target === 'library' ? 'version' : target);
      const result: any = await executeMediaTool('media__arrange', { ...args, action, asset_ids: [action === 'poster' ? 'vid' : 'img'], reference_name: 'New name', preview_frame_time_code: '00:00:05:00' }, context(http));
      expect(result.ok).toBe(true); expect(http.patch).toHaveBeenCalledOnce();
    });
    it('reorders only a complete group of one placement type where Apple supports order', async () => {
      const http = fakeHttp(target === 'library' ? 'version' : target);
      // Apple refuses an ordering that mixes screenshots and previews (409).
      const mixed = executeMediaTool('media__arrange', { ...args, action: 'reorder', placement_ids: ['pv', 'pi'], placement_group: 'phone' }, context(http));
      await expect(mixed).rejects.toThrow(target === 'event' ? /no order/ : /one placement type/);
      expect(http.post).not.toHaveBeenCalled();
      if (target === 'event') return;
      const request = executeMediaTool('media__arrange', { ...args, action: 'reorder', placement_ids: ['pi'], placement_group: 'phone' }, context(http));
      expect((await request as any).ok).toBe(true);
      expect(http.post.mock.calls[0][1].data.relationships.orderedPlacements.data.map((r: any) => r.id)).toEqual(['pi']);
    });
    if (target !== 'library') it('places an existing file without uploading another copy', async () => {
      const http = fakeHttp(target);
      await executeMediaTool('media__arrange', { ...args, action: 'place', asset_ids: ['img'], placement_type: 'APP_SCREENSHOT' }, context(http));
      expect(http.post.mock.calls[0][0]).toBe('/v1/appAssetLibraryPlacements'); expect(http.uploadAssetPart).not.toHaveBeenCalled();
    });
    if (target !== 'library') it('removes a placement only from the named page after showing its file', async () => {
      const http = fakeHttp(target);
      const request = { ...args, action: 'remove', placement_ids: ['pi'] };
      const preview = await buildMediaPreview('media__arrange', request, http as any);
      expect(preview.strong).toBe(true);
      expect(preview.message).toContain('Hero image');
      expect(preview.message).toContain(pages[target]);
      expect(preview.dialog).toMatchObject({ title: `Remove ${target === 'event' ? 'an image' : 'a screenshot'} from the ${{ version: 'App Store page', cpp: 'custom product page', ppo: 'product page test', event: 'in-app event' }[target]}?`, action: 'Remove' });
      expect(preview.dialog!.body).toMatch(/^Example · .+\n\nHero image will be taken off this page\.\n\nThe file stays in the media library, so it can be placed again\.$/);
      expect(preview.dialog!.body).not.toMatch(/\[|appAsset|placements/);
      await executeMediaTool('media__arrange', request, context(http, { approvedPlanFingerprint: preview.planFingerprint }));
      expect(http.delete).toHaveBeenCalledWith('/v1/appAssetLibraryPlacements/pi');
    });
  });
}

describe('media on a retention message', () => {
  const retentionPlacement = { type: 'appAssetLibraryPlacements', id: 'pr', attributes: { placementType: 'RETENTION_MESSAGE_ASSET', state: 'PARENT_APPROVED' }, relationships: { image: link('img'), retentionMessageVersion: link('rmv') } };
  // Apple's placement for a retention message hangs off the message version, which names no app.
  function retentionHttp(owner = 'app', placed = true) {
    const http = fakeHttp('version'); const original = http.get.getMockImplementation()!;
    http.get.mockImplementation(async (path: string, query?: any) => {
      if (path === '/v1/retentionMessageVersions/rmv') return { data: withIncludes({ id: 'rmv', attributes: { state: 'PREPARE_FOR_SUBMISSION' }, relationships: { retentionMessage: link('rm') } }, query) };
      if (path === '/v1/apps/app/retentionMessages') return { data: owner === 'app' ? [{ id: 'rm', attributes: { referenceName: 'Stay with us' } }] : [] };
      if (path === '/v1/retentionMessageVersions/rmv/placement') return placed ? { data: retentionPlacement, included: [structuredClone(imageRow)] } : { data: null };
      if (path === '/v1/appAssetLibraryImages/img/placements') return { data: [withIncludes(retentionPlacement, query)] };
      if (path === '/v1/appAssetLibraryVideos/vid/placements') return { data: [] };
      return original(path, query);
    });
    return http;
  }
  it('lists the library when a file is placed on a retention message', async () => {
    const result: any = await executeMediaTool('media__list', pageArgs('library'), context(retentionHttp()));
    expect(result.assets[0].placements[0]).toMatchObject({ id: 'pr', pageId: 'rmv', target: 'retention' });
    expect(result.pages.map((p: any) => p.label)).toContain('retention message Stay with us');
  });
  it('lists the one image on a retention message version, or none', async () => {
    const args = { app: 'Example', target: 'retention', page_id: 'rmv' };
    const placed: any = await executeMediaTool('media__list', args, context(retentionHttp()));
    expect(placed.pages[0].sets).toEqual([expect.objectContaining({ kind: 'image', placementType: 'RETENTION_MESSAGE_ASSET', count: 1 })]);
    const empty: any = await executeMediaTool('media__list', args, context(retentionHttp('app', false)));
    expect(empty.pages[0].sets).toEqual([]);
  });
  it('places a library image on a retention message version', async () => {
    const http = retentionHttp('app', false);
    await executeMediaTool('media__arrange', { app: 'Example', target: 'retention', page_id: 'rmv', action: 'place', asset_ids: ['img'], placement_type: 'RETENTION_MESSAGE_ASSET' }, context(http));
    const [path, body] = http.post.mock.calls[0] as any[];
    expect(path).toBe('/v1/appAssetLibraryPlacements');
    expect(body.data.relationships.retentionMessageVersion.data.id).toBe('rmv');
    expect(validateBody(BODY_SCHEMAS[mediaOperation(MEDIA_OPS.placement).bodyRef!], body)).toEqual([]);
  });
  it('refuses a retention message version from another app', async () => {
    const http = retentionHttp('foreign-app');
    await expect(executeMediaTool('media__arrange', { app: 'Example', target: 'retention', page_id: 'rmv', action: 'place', asset_ids: ['img'], placement_type: 'RETENTION_MESSAGE_ASSET' }, context(http))).rejects.toThrow(/does not belong/);
    expect(http.post).not.toHaveBeenCalled();
  });
});

describe('media resolution, confirmation and file safety', () => {
  const uploadArgs = () => ({ ...pageArgs('version'), file_path: file, category: 'APP_SCREENSHOTS_AND_PREVIEWS', placement_type: 'APP_SCREENSHOT' });
  it.each(['platform', 'version'])('refuses ambiguous %s for both preview and apply', async (ambiguous) => {
    const http = fakeHttp(); const original = http.get.getMockImplementation()!;
    http.get.mockImplementation(async (path, query) => path.endsWith('/appStoreVersions') ? { data: ['v1', 'v2'].map((id, i) => ({ id, attributes: { platform: ambiguous === 'platform' && i ? 'MAC_OS' : 'IOS', versionString: ambiguous === 'version' && i ? '4.0' : '3.0', appStoreState: 'PREPARE_FOR_SUBMISSION' } })) } : original(path, query));
    await expect(buildMediaPreview('media__upload', uploadArgs(), http as any)).rejects.toThrow(/platform|Ambiguous/);
    await expect(executeMediaTool('media__upload', uploadArgs(), context(http))).rejects.toThrow(/platform|Ambiguous/);
    expect(http.post).not.toHaveBeenCalled();
  });
  it.each(['cpp', 'ppo', 'event'] as const)('refuses a %s localization owned by another app', async (target) => {
    const http = fakeHttp(target); const original = http.get.getMockImplementation()!;
    http.get.mockImplementation(async (path, query) => {
      const result = await original(path, query);
      if (path === '/v1/apps/app/appEvents') return { data: [] };
      if (result.data?.relationships?.app) result.data.relationships.app = link('foreign-app');
      return result;
    });
    await expect(executeMediaTool('media__upload', { ...uploadArgs(), ...pageArgs(target), locale: undefined }, context(http))).rejects.toThrow(/does not belong/);
    expect(http.post).not.toHaveBeenCalled();
  });
  it('rejects truncated ownership lists', async () => {
    const http = fakeHttp(); const original = http.get.getMockImplementation()!;
    http.get.mockImplementation(async (path, query) => { const res = await original(path, query); return path.endsWith('/images') ? { ...res, meta: { paging: { total: 2 } } } : res; });
    await expect(executeMediaTool('media__delete', { ...pageArgs('library'), asset_ids: ['img'] }, context(http))).rejects.toThrow(/Truncated/);
    expect(http.delete).not.toHaveBeenCalled();
  });
  it('follows list pagination rather than silently missing a later file', async () => {
    const http = fakeHttp(); const original = http.get.getMockImplementation()!;
    http.get.mockImplementation(async (path, query) => path.endsWith('/images') ? { data: [], links: { next: '/next-image' } } : path === '/next-image' ? { data: [{ ...structuredClone(imageRow), relationships: { placements: { data: [{ id: 'pi' }] } } }], included: [withIncludes(placement('version', 'image'), { include: 'placements' })] } : original(path, query));
    const res: any = await executeMediaTool('media__delete', { ...pageArgs('library'), asset_ids: ['img'] }, context(http, { dryRun: true }));
    expect(res.wouldSend[0].name).toBe('Hero image'); expect(http.delete).not.toHaveBeenCalled();
  });
  it('detects a changed target after approval', async () => {
    const http = fakeHttp(); const args = { ...pageArgs('library'), asset_ids: ['img'] };
    const preview = await buildMediaPreview('media__delete', args, http as any);
    const original = http.get.getMockImplementation()!;
    http.get.mockImplementation(async (path, query) => { const result = await original(path, query); if (path.endsWith('/images')) result.data[0].attributes.referenceName = 'Changed file'; return result; });
    await expect(executeMediaTool('media__delete', args, context(http, { approvedPlanFingerprint: preview.planFingerprint }))).rejects.toThrow(/changed since confirmation/);
    expect(http.delete).not.toHaveBeenCalled();
  });
  it.each(['directory', 'empty', 'secret', 'large-image', 'large-video'] as const)('refuses %s before network access', async (bad) => {
    if (bad === 'empty') await fs.writeFile(file, '');
    if (bad === 'secret') await fs.writeFile(file, 'not media, not a real credential');
    if (bad.startsWith('large')) { const fd = await fs.open(file, 'r+'); await fd.truncate((bad === 'large-image' ? 51 : 501) * 1024 * 1024); await fd.close(); }
    const http = fakeHttp();
    await expect(executeMediaTool('media__upload', { ...uploadArgs(), file_path: bad === 'directory' ? dir : file }, context(http))).rejects.toThrow();
    expect(http.get).not.toHaveBeenCalled(); expect(http.post).not.toHaveBeenCalled();
  });
  it('reads only from the opened descriptor when the path is replaced', async () => {
    const originalOpen = vi.mocked(fs.open).getMockImplementation()!;
    const readSizes: number[] = [];
    const descriptorBytes: Buffer[] = [];
    vi.mocked(fs.open).mockImplementationOnce(async (...args: Parameters<typeof fs.open>) => {
      const fd = await originalOpen(...args);
      const read = fd.read.bind(fd);
      let first = true;
      fd.read = (async (buffer: Buffer, offset: number, length: number, position: number) => {
        readSizes.push(length);
        const result = await read(buffer, offset, length, position);
        descriptorBytes.push(Buffer.from(buffer.subarray(offset, offset + result.bytesRead)));
        if (first) { first = false; await fs.rename(file, join(dir, 'original.png')); await fs.writeFile(file, 'different path content'); }
        return result;
      }) as any;
      return fd;
    });
    const http = fakeHttp();
    // Rename changes ctime on some filesystems; either safe refusal or the
    // original descriptor's bytes is acceptable, never replacement content.
    let refused = false;
    try { await executeMediaTool('media__upload', uploadArgs(), context(http)); } catch (err) { expect(String(err)).toMatch(/File changed/); refused = true; }
    if (refused) expect(http.uploadAssetPart).not.toHaveBeenCalled();
    else { expect(http.uploadAssetPart).toHaveBeenCalledOnce(); expect(http.uploadAssetPart.mock.calls[0][1]).toEqual(PNG); }
    // Head, digest, and (unless refused) the reserved range sent from the same descriptor.
    expect(descriptorBytes).toHaveLength(refused ? 2 : 3);
    for (const bytes of descriptorBytes.slice(1)) expect(bytes).toEqual(PNG);
    expect(vi.mocked(fs.open)).toHaveBeenCalledTimes(1);
    expect(vi.mocked(fs.readFile)).not.toHaveBeenCalled();
    expect(readSizes[0]).toBe(12); expect(Math.max(...readSizes)).toBeLessThanOrEqual(1024 * 1024);
  });
  it('checks fstat before reading a file that grew after the initial stat', async () => {
    const originalOpen = vi.mocked(fs.open).getMockImplementation()!;
    vi.mocked(fs.open).mockImplementationOnce(async (...args: Parameters<typeof fs.open>) => {
      const fd = await originalOpen(...args); const info = await fd.stat();
      vi.spyOn(fd, 'stat').mockResolvedValue({ ...info, size: 501 * 1024 * 1024, isFile: () => true } as any);
      vi.spyOn(fd, 'read').mockImplementation(() => { throw new Error('must not read'); });
      return fd;
    });
    await expect(executeMediaTool('media__upload', uploadArgs(), context(fakeHttp()))).rejects.toThrow(/File size/);
  });
  it('keeps dry-run free of reserve, byte transfer, commit and placement', async () => {
    const http = fakeHttp(); const res: any = await executeMediaTool('media__upload', uploadArgs(), context(http, { dryRun: true }));
    expect(res.wouldSend).toHaveLength(2); expect(res.risk).toBe('public');
    expect(http.post).not.toHaveBeenCalled(); expect(http.patch).not.toHaveBeenCalled(); expect(http.uploadAssetPart).not.toHaveBeenCalled();
  });
  it('reports upload success and placement failure separately', async () => {
    const http = fakeHttp(); const original = http.post.getMockImplementation()!;
    http.post.mockImplementation(async (path, body) => { if (path.endsWith('Placements')) throw new Error('Wrong size'); return original(path, body); });
    const result: any = await executeMediaTool('media__upload', uploadArgs(), context(http));
    expect(result).toMatchObject({ ok: false, placed: false, assetId: 'new', placementError: 'Wrong size', retryWith: 'media__arrange' });
    expect(http.patch).toHaveBeenCalledOnce();
  });
  it.each(['UPLOAD_COMPLETE', 'READY_FOR_REVIEW', 'PREPARE_FOR_SUBMISSION', 'APPROVED', 'FAILED'])('reports review submission only when Apple says %s', async (state) => {
    const http = fakeHttp(); http.patch.mockResolvedValue({ data: { id: 'new', attributes: { state } } });
    const result: any = await executeMediaTool('media__upload', uploadArgs(), context(http));
    if (['READY_FOR_REVIEW', 'PREPARE_FOR_SUBMISSION'].includes(state)) expect(result.review).toMatchObject({ required: true, submitWith: 'release__submit_items', item: { type: 'appAssetLibraryImage', id: 'new' } });
    else expect(result.review).toBeUndefined();
    if (state === 'FAILED') { expect(result.placed).toBe(false); expect(http.post).toHaveBeenCalledOnce(); }
  });
  it('does not claim a review submission for an unplaced or failed placement', async () => {
    const library = fakeHttp(); library.patch.mockResolvedValue({ data: { id: 'new', attributes: { state: 'READY_FOR_REVIEW' } } });
    const stored: any = await executeMediaTool('media__upload', { ...uploadArgs(), target: 'library', locale: undefined, placement_type: undefined }, context(library));
    expect(stored.review).toBeUndefined();

    const failed = fakeHttp(); failed.patch.mockResolvedValue({ data: { id: 'new', attributes: { state: 'READY_FOR_REVIEW' } } });
    failed.post.mockImplementation(async (path: string) => path.endsWith('/appAssetLibraryPlacements')
      ? { data: { id: 'placement-1', attributes: { state: 'FAILED' } } }
      : { data: { id: 'new', attributes: { uploadOperations: [{ method: 'PUT', url: 'https://upload.invalid/part', offset: 0, length: PNG.length }] } } });
    const placed: any = await executeMediaTool('media__upload', uploadArgs(), context(failed));
    expect(placed).toMatchObject({ ok: false, placed: false, placementState: 'FAILED' });
    expect(placed.review).toBeUndefined();
  });
  describe('several files in one call', () => {
    const batch = async (n: number) => {
      const paths = [];
      for (let i = 1; i <= n; i++) { const path = join(dir, `0${i}.png`); await fs.writeFile(path, PNG); paths.push(path); }
      const { file_path: _file, ...rest } = uploadArgs();
      return { ...rest, file_paths: paths };
    };
    it('shows one preview naming every file, and uploads and places them in order', async () => {
      const args = await batch(3);
      const preview: any = await buildMediaPreview('media__upload', args, fakeHttp() as any);
      expect(preview.dialog.title).toBe('Upload 3 screenshots?');
      expect(preview.dialog.body).toMatch(/01\.png.*02\.png.*03\.png/);
      expect(preview.strong).toBe(false);
      const http = fakeHttp();
      const result: any = await executeMediaTool('media__upload', args, context(http, { approvedPlanFingerprint: preview.planFingerprint }));
      expect(result).toMatchObject({ ok: true, risk: 'public' });
      expect(result.files.map((f: any) => f.fileName)).toEqual(['01.png', '02.png', '03.png']);
      expect(http.post.mock.calls.filter(([path]) => path === '/v1/appAssetLibraryPlacements')).toHaveLength(3);
      expect(http.get.mock.calls.filter(([path]) => path === '/v1/apps')).toHaveLength(1);
    });
    it('stops at the first file that does not finish and names the rest', async () => {
      const args = await batch(3);
      const http = fakeHttp(); let calls = 0;
      http.uploadAssetPart.mockImplementation(async () => { if (++calls === 2) throw new Error('Upload failed'); });
      const result: any = await executeMediaTool('media__upload', args, context(http));
      expect(result).toMatchObject({ ok: false, remainingFilePaths: [args.file_paths[2]] });
      expect(result.files).toHaveLength(2);
      expect(result.files[1]).toMatchObject({ ok: false, fileName: '02.png', failedPhase: 'upload' });
    });
    it('refuses a run whose files changed after it was approved', async () => {
      const args = await batch(2);
      const preview: any = await buildMediaPreview('media__upload', args, fakeHttp() as any);
      await fs.writeFile(args.file_paths[1], Buffer.concat([PNG, Buffer.from('x')]));
      const http = fakeHttp();
      await expect(executeMediaTool('media__upload', args, context(http, { approvedPlanFingerprint: preview.planFingerprint }))).rejects.toThrow(/changed since confirmation/);
      expect(http.post).not.toHaveBeenCalled();
    });
    it.each([
      ['both path fields', { file_path: '/tmp/a.png' }, /not both/],
      ['eleven files', { file_paths: Array.from({ length: 11 }, (_, i) => `/tmp/${i}.png`) }, /1–10/],
      ['a repeated file', { file_paths: ['/tmp/a.png', '/tmp/a.png'] }, /twice/],
      ['one name for many files', { reference_name: 'Hero' }, /one file/],
    ])('refuses %s before reading a file', async (_label, extra, error) => {
      const http = fakeHttp();
      await expect(executeMediaTool('media__upload', { ...(await batch(2)), ...extra }, context(http))).rejects.toThrow(error);
      expect(http.get).not.toHaveBeenCalled();
    });
  });
  it('reports a reserved ID when byte transfer fails', async () => {
    const http = fakeHttp(); http.uploadAssetPart.mockRejectedValue(new Error('Upload failed'));
    const result: any = await executeMediaTool('media__upload', uploadArgs(), context(http));
    expect(result).toMatchObject({ ok: false, assetId: 'new', failedPhase: 'upload' }); expect(http.patch).not.toHaveBeenCalled();
  });
  it('rejects incomplete byte ranges before upload or commit', async () => {
    const http = fakeHttp(); http.post.mockResolvedValue({ data: { id: 'new', attributes: { uploadOperations: [{ method: 'PUT', url: 'https://upload.invalid/part', offset: 0, length: 3 }] } } });
    const result: any = await executeMediaTool('media__upload', uploadArgs(), context(http));
    expect(result.error).toMatch(/complete file/); expect(http.uploadAssetPart).not.toHaveBeenCalled(); expect(http.patch).not.toHaveBeenCalled();
  });
  it.each([[], Array.from({ length: 51 }, (_, i) => String(i)), ['img', 'img'], [123]])('rejects invalid deletion IDs %#', async (ids) => {
    const http = fakeHttp();
    await expect(executeMediaTool('media__delete', { ...pageArgs('library'), asset_ids: ids }, context(http))).rejects.toThrow();
    expect(http.delete).not.toHaveBeenCalled();
  });
  it('refuses a partial reorder and mixed image/video poster changes before any write', async () => {
    const http = fakeHttp();
    const get = http.get.getMockImplementation()!;
    // A second screenshot in the group, so ['pi'] alone leaves one out.
    http.get.mockImplementation(async (path: string, query?: any) => {
      const res = await get(path, query);
      if (path === '/v1/appStoreVersionLocalizations/loc/placements') res.data.push({ ...structuredClone(res.data[0]), id: 'pi2' });
      return res;
    });
    await expect(executeMediaTool('media__arrange', { ...pageArgs('version'), action: 'reorder', placement_ids: ['pi'], placement_group: 'phone' }, context(http))).rejects.toThrow(/every APP_SCREENSHOT placement/);
    await expect(executeMediaTool('media__arrange', { ...pageArgs('library'), action: 'poster', asset_ids: ['vid', 'img'], preview_frame_time_code: '00:00:01:00' }, context(http))).rejects.toThrow(/require videos/);
    expect(http.post).not.toHaveBeenCalled(); expect(http.patch).not.toHaveBeenCalled();
  });
  it('uses action/target risk and exposes exactly four tools without legacy aliases', async () => {
    expect(MEDIA_TOOLS.map((t) => t.name)).toEqual(['media__list', 'media__upload', 'media__arrange', 'media__delete']);
    expect(mediaRisk('media__upload', { target: 'library' })).toBe('low');
    // A series allowed for page removals never covers library deletion, archiving or a replace.
    expect(new Set([
      mediaSeriesKey('media__delete', { target: 'version' }), mediaSeriesKey('media__delete', { target: 'library' }),
      mediaSeriesKey('media__arrange', { target: 'version', action: 'remove' }), mediaSeriesKey('media__arrange', { target: 'library', action: 'archive' }),
      mediaSeriesKey('media__upload', { target: 'version' }), mediaSeriesKey('media__upload', { target: 'app_clip_header_image', replace: true }),
    ]).size).toBe(6);
    expect(mediaRisk('media__upload', { target: 'version' })).toBe('public');
    for (const action of ['remove', 'archive', 'remove ', 'archive\n']) expect(mediaRisk('media__arrange', { target: 'version', action })).toBe('destructive');
    await expect(executeMediaTool('listing__get_screenshots', pageArgs('version'), context(fakeHttp()))).rejects.toThrow(/Unknown media tool/);
  });
  it('rejects undeclared arrange actions before resolution or any write', async () => {
    const http = fakeHttp();
    for (const action of ['delete', 'DELETE', 'archive-now']) {
      const request = { ...pageArgs('library'), action, asset_ids: action === 'delete' ? Array.from({ length: 50 }, (_, i) => `asset-${i}`) : ['img'] };
      await expect(buildMediaPreview('media__arrange', request, http as any)).rejects.toThrow(/Unknown media action/);
      await expect(executeMediaTool('media__arrange', request, context(http))).rejects.toThrow(/Unknown media action/);
    }
    expect(http.get).not.toHaveBeenCalled(); expect(http.delete).not.toHaveBeenCalled();
  });
  it.each(['remove ', 'archive\n'])('normalizes %j before risk and uses one destructive preview/apply plan', async (action) => {
    const http = fakeHttp();
    const request = action.startsWith('remove') ? { ...pageArgs('version'), action, placement_ids: ['pi'] } : { ...pageArgs('library'), action, asset_ids: ['img'] };
    const preview = await buildMediaPreview('media__arrange', request, http as any);
    expect(preview.strong).toBe(true); expect(preview.message).toContain('DESTRUCTIVE');
    const result: any = await executeMediaTool('media__arrange', request, context(http, { approvedPlanFingerprint: preview.planFingerprint }));
    expect(result.risk).toBe('destructive');
    if (action.startsWith('remove')) expect(http.delete).toHaveBeenCalledOnce(); else expect(http.patch).toHaveBeenCalledOnce();
  });
  it('refuses a product page test made with the retired v1 API, by name', async () => {
    const http = fakeHttp('ppo'); const original = http.get.getMockImplementation()!;
    http.get.mockImplementation(async (path, query) => path === '/v1/appStoreVersionExperimentTreatments/treatment'
      ? { data: { id: 'treatment', type: 'appStoreVersionExperimentTreatments', attributes: { name: 'Blue' }, relationships: {} } }
      : original(path, query));
    await expect(executeMediaTool('media__list', pageArgs('ppo'), context(http))).rejects.toThrow(/retired v1 API/);
  });
  it('refuses a library-target remove before reading a live placement', async () => {
    const http = fakeHttp();
    const request = { ...pageArgs('library'), action: 'remove', placement_ids: ['pi'] };
    await expect(buildMediaPreview('media__arrange', request, http as any)).rejects.toThrow(/named page/);
    await expect(executeMediaTool('media__arrange', request, context(http))).rejects.toThrow(/named page/);
    expect(http.get).not.toHaveBeenCalled(); expect(http.delete).not.toHaveBeenCalled();
  });
  it('exposes library and reference IDs through media__list and verifies ownership', async () => {
    const http = fakeHttp();
    const result: any = await executeMediaTool('media__list', { ...pageArgs('library'), library_id: 'lib', ref_data_id: 'ref' }, context(http));
    expect(result.libraryId).toBe('lib'); expect(result.limits.map((r: any) => r.id)).toEqual(['ref']);
    expect(http.get).toHaveBeenCalledWith('/v1/appAssetLibraries/lib', undefined);
    expect(http.get).toHaveBeenCalledWith('/v1/appAssetLibraryRefData/ref', undefined);
    await expect(executeMediaTool('media__list', { ...pageArgs('library'), library_id: 'foreign' }, context(http))).rejects.toThrow(/does not belong/);
  });
  it('ignores truncated included relationships and pages through every file placement before deletion', async () => {
    const http = fakeHttp(); const original = http.get.getMockImplementation()!;
    http.get.mockImplementation(async (path, query) => {
      if (path === '/v1/appAssetLibraryImages/img/placements') return { data: Array.from({ length: 10 }, (_, i) => ({ ...placement('version', 'image', `p${i}`), relationships: { image: link('img'), appStoreVersionLocalization: link(`loc-${i}`) } })), links: { next: '/next-placements' }, meta: { paging: { total: 30 } } };
      if (path === '/next-placements') return { data: Array.from({ length: 20 }, (_, i) => ({ ...placement('version', 'image', `p${i + 10}`), relationships: { image: link('img'), appStoreVersionLocalization: link(`loc-${i + 10}`) } })), meta: { paging: { total: 30 } } };
      if (/^\/v1\/appStoreVersionLocalizations\/loc-\d+$/.test(path)) return { data: withIncludes({ id: path.split('/').at(-1), attributes: { locale: 'en-US' }, relationships: { appStoreVersion: link('v1') } }, query) };
      const result = await original(path, query);
      if (path.endsWith('/images')) result.data[0].relationships = { placements: { data: Array.from({ length: 10 }, (_, i) => ({ id: `p${i}` })), meta: { paging: { total: 30 } }, links: { next: '/irrelevant-included-cursor' } } };
      return result;
    });
    const request = { ...pageArgs('library'), asset_ids: ['img'] };
    const preview = await buildMediaPreview('media__delete', request, http as any);
    expect(preview.message).toContain('(loc-29)');
    expect(preview.message).toContain('(loc-0)');
    expect(http.get.mock.calls.some(([path]) => path === '/next-placements')).toBe(true);
    expect(http.get.mock.calls.some(([path]) => path === '/irrelevant-included-cursor')).toBe(false);
    const applied: any = await executeMediaTool('media__delete', request, context(http, { approvedPlanFingerprint: preview.planFingerprint }));
    expect(applied.ok).toBe(true); expect(http.delete).toHaveBeenCalledOnce();
  });
  it('refuses a placement list whose reported total is larger than its fetched rows', async () => {
    const http = fakeHttp(); const original = http.get.getMockImplementation()!;
    http.get.mockImplementation(async (path, query) => path === '/v1/appAssetLibraryImages/img/placements'
      ? { data: [placement('version', 'image')], meta: { paging: { total: 30 } } }
      : original(path, query));
    await expect(buildMediaPreview('media__delete', { ...pageArgs('library'), asset_ids: ['img'] }, http as any)).rejects.toThrow(/Truncated/);
    expect(http.delete).not.toHaveBeenCalled();
  });
  it.each(['library', 'version'] as const)('shows every page affected by %s library-file updates', async (target) => {
    for (const action of ['archive', 'poster', 'rename'] as const) {
      const http = fakeHttp(); const original = http.get.getMockImplementation()!;
      const kind = action === 'poster' ? 'video' : 'image';
      const assetId = kind === 'video' ? 'vid' : 'img';
      const path = `/v1/appAssetLibrary${kind === 'video' ? 'Videos/vid' : 'Images/img'}/placements`;
      http.get.mockImplementation(async (requestPath, query) => requestPath === path
        ? { data: [placement('version', kind), placement('cpp', kind, `cpp-${assetId}`)].map((row) => withIncludes(row, query)) }
        : original(requestPath, query));
      const args = { ...pageArgs(target), action, asset_ids: [assetId], reference_name: 'Updated', preview_frame_time_code: '00:00:05:00' };
      const preview = await buildMediaPreview('media__arrange', args, http as any);
      expect(preview.message).toContain('IOS version 3.0');
      expect(preview.message).toContain('CPP Summer');
      expect(preview.message).toContain(kind === 'video' ? 'Preview video' : 'Hero image');
      const result: any = await executeMediaTool('media__arrange', args, context(http, { approvedPlanFingerprint: preview.planFingerprint }));
      expect(result.ok).toBe(true); expect(http.patch).toHaveBeenCalledOnce();
    }
  });
  it('rejects a shared-file update if another page placement changed after confirmation', async () => {
    const http = fakeHttp(); const original = http.get.getMockImplementation()!;
    let changed = false;
    http.get.mockImplementation(async (path, query) => path === '/v1/appAssetLibraryImages/img/placements'
      ? { data: [placement('version', 'image'), placement(changed ? 'event' : 'cpp', 'image', 'other')].map((row) => withIncludes(row, query)) }
      : original(path, query));
    const args = { ...pageArgs('version'), action: 'archive', asset_ids: ['img'] };
    const preview = await buildMediaPreview('media__arrange', args, http as any);
    expect(preview.message).toContain('CPP Summer');
    changed = true;
    await expect(executeMediaTool('media__arrange', args, context(http, { approvedPlanFingerprint: preview.planFingerprint }))).rejects.toThrow(/changed since confirmation/);
    expect(http.patch).not.toHaveBeenCalled();
  });
  it.each(['toString', 'constructor'])('rejects prototype target %s before any request', async (target) => {
    const http = fakeHttp();
    await expect(executeMediaTool('media__list', { app: 'Example', target }, context(http))).rejects.toThrow(/Unknown media target/);
    await expect(buildMediaPreview('media__arrange', { app: 'Example', target, action: 'archive', asset_ids: ['img'] }, http as any)).rejects.toThrow(/Unknown media target/);
    expect(http.get).not.toHaveBeenCalled();
  });
  it('refuses library deletion when a placement belongs to a foreign app page', async () => {
    const http = fakeHttp(); const original = http.get.getMockImplementation()!;
    http.get.mockImplementation(async (path, query) => {
      const result = await original(path, query);
      if (path === '/v1/appStoreVersions/v1') result.data.relationships.app = link('foreign');
      return result;
    });
    await expect(buildMediaPreview('media__delete', { ...pageArgs('library'), asset_ids: ['img'] }, http as any)).rejects.toThrow(/does not belong/);
    expect(http.delete).not.toHaveBeenCalled();
  });
  it.each([Buffer.from([0xff, 0xd8, 0xff]), Buffer.from([0,0,0,20,0x66,0x74,0x79,0x70,0x68,0x65,0x69,0x63]), Buffer.from([0,0,0,20,0x66,0x74,0x79,0x70,0x61,0x76,0x69,0x66]), Buffer.from([0,0,0,20,0x66,0x74,0x79,0x70,0x4d,0x34,0x41,0x20])])('rejects a short or non-video brand before network', async (bytes) => {
    await fs.writeFile(file, bytes);
    const http = fakeHttp();
    await expect(executeMediaTool('media__upload', uploadArgs(), context(http))).rejects.toThrow(/not a PNG, JPEG, MP4 or MOV/);
    expect(http.get).not.toHaveBeenCalled(); expect(http.post).not.toHaveBeenCalled();
  });
  it('rejects a video in a screenshot placement before reserve or placement', async () => {
    await fs.writeFile(file, VIDEO);
    const http = fakeHttp();
    await expect(executeMediaTool('media__upload', uploadArgs(), context(http))).rejects.toThrow(/requires a image/);
    expect(http.post).not.toHaveBeenCalled();
    await expect(executeMediaTool('media__arrange', { ...pageArgs('version'), action: 'place', asset_ids: ['vid'], placement_type: 'APP_SCREENSHOT' }, context(http))).rejects.toThrow(/requires a image/);
  });
  it('shows the canonical realpath and byte size in upload previews and dialogs', async () => {
    const linked = join(dir, 'alias.png');
    await fs.symlink(file, linked);
    const canonical = await fs.realpath(file);
    const http = fakeHttp();

    const pagePreview = await buildMediaPreview('media__upload', { ...uploadArgs(), file_path: linked }, http as any);
    expect(pagePreview.message).toContain(`${canonical} (new image, ${PNG.length} bytes)`);
    expect(pagePreview.dialog.body).toContain(canonical);
    expect(pagePreview.dialog.body).toContain(`${PNG.length} bytes`);

    const second = join(dir, 'second.png');
    await fs.writeFile(second, PNG);
    const canonicalSecond = await fs.realpath(second);
    const { file_path: _fp, ...batchBase } = uploadArgs();
    const batch = await buildMediaPreview('media__upload', { ...batchBase, file_paths: [linked, second] }, http as any);
    expect(batch.message).toContain(`${canonical} (new image, ${PNG.length} bytes)`);
    expect(batch.message).toContain(`${canonicalSecond} (new image, ${PNG.length} bytes)`);
    expect(batch.dialog.body).toContain(canonical);
    expect(batch.dialog.body).toContain(canonicalSecond);

    const fileHttpMock = {
      get: vi.fn(async (path: string) => {
        if (path === '/v1/apps') return { data: [{ id: 'app', attributes: { name: 'Example', bundleId: 'example.app' } }] };
        if (path === '/v1/appStoreReviewDetails/rev-1') return { data: { id: 'rev-1', attributes: {}, relationships: { appStoreVersion: link('v1') } } };
        if (path === '/v1/appStoreVersions/v1') return { data: { id: 'v1', attributes: { versionString: '3.0', platform: 'IOS' }, relationships: { app: link('app') } } };
        if (path === '/v1/appStoreReviewDetails/rev-1/appStoreReviewAttachments') return { data: [] };
        throw new Error(`Unexpected GET ${path}`);
      }),
      post: vi.fn(),
      patch: vi.fn(),
      delete: vi.fn(),
      uploadAssetPart: vi.fn(),
    };
    const note = join(dir, 'notes.txt');
    await fs.writeFile(note, 'review attachment payload');
    const noteLink = join(dir, 'notes-link.txt');
    await fs.symlink(note, noteLink);
    const canonicalNote = await fs.realpath(note);
    const filePreview = await buildMediaPreview('media__upload', { app: 'Example', target: 'app_review_attachment', page_id: 'rev-1', file_path: noteLink }, fileHttpMock as any);
    expect(filePreview.message).toContain(`New file:   ${canonicalNote} (25 bytes)`);
    expect(filePreview.dialog.body).toContain(`New file: ${canonicalNote} (25 bytes,`);
  });
  it('blocks restricted credential paths and configured private keys directly and via symlinks', async () => {
    const http = fakeHttp();
    const restrictedDir = await fs.mkdtemp(join(tmpdir(), 'heimdall-config-'));
    const savedConfigDir = process.env.ASC_CONFIG_DIR;
    try {
      process.env.ASC_CONFIG_DIR = restrictedDir;
      const secretInConfig = join(restrictedDir, 'config.json');
      await fs.writeFile(secretInConfig, PNG);
      const linkToConfig = join(dir, 'escape-config.png');
      await fs.symlink(secretInConfig, linkToConfig);

      await expect(executeMediaTool('media__upload', { ...uploadArgs(), file_path: secretInConfig }, context(http))).rejects.toThrow(/restricted credential or config directory/);
      await expect(executeMediaTool('media__upload', { ...uploadArgs(), file_path: linkToConfig }, context(http))).rejects.toThrow(/restricted credential or config directory/);

      const keyFile = join(dir, 'AuthKey_TEST.p8');
      await fs.writeFile(keyFile, PNG);
      const linkToKey = join(dir, 'escape-key.png');
      await fs.symlink(keyFile, linkToKey);

      await expect(executeMediaTool('media__upload', { ...uploadArgs(), file_path: keyFile }, context(http, { uploadPolicy: { privateKeyPath: keyFile } }))).rejects.toThrow(/configured private key/);
      await expect(executeMediaTool('media__upload', { ...uploadArgs(), file_path: linkToKey }, context(http, { uploadPolicy: { privateKeyPath: keyFile } }))).rejects.toThrow(/configured private key/);
      expect(http.get).not.toHaveBeenCalled();
      expect(http.post).not.toHaveBeenCalled();
    } finally {
      if (savedConfigDir === undefined) delete process.env.ASC_CONFIG_DIR;
      else process.env.ASC_CONFIG_DIR = savedConfigDir;
      await fs.rm(restrictedDir, { recursive: true, force: true });
    }
  });
  it('enforces ASC_UPLOAD_DIR allowlist with canonical realpath prefix checks', async () => {
    const allowedDir = await fs.mkdtemp(join(tmpdir(), 'heimdall-allowed-'));
    const outsideDir = await fs.mkdtemp(join(tmpdir(), 'heimdall-outside-'));
    try {
      const okFile = join(allowedDir, 'ok.png');
      const outsideFile = join(outsideDir, 'outside.png');
      const escapeLink = join(allowedDir, 'escape.png');
      await fs.writeFile(okFile, PNG);
      await fs.writeFile(outsideFile, PNG);
      await fs.symlink(outsideFile, escapeLink);

      const http = fakeHttp();
      const policy = { allowedDirs: [allowedDir] };
      const okRes: any = await executeMediaTool('media__upload', { ...uploadArgs(), file_path: okFile }, context(http, { uploadPolicy: policy }));
      expect(okRes.ok).toBe(true);

      const blockedHttp = fakeHttp();
      await expect(executeMediaTool('media__upload', { ...uploadArgs(), file_path: outsideFile }, context(blockedHttp, { uploadPolicy: policy }))).rejects.toThrow(/outside ASC_UPLOAD_DIR/);
      await expect(executeMediaTool('media__upload', { ...uploadArgs(), file_path: escapeLink }, context(blockedHttp, { uploadPolicy: policy }))).rejects.toThrow(/outside ASC_UPLOAD_DIR/);
      expect(blockedHttp.get).not.toHaveBeenCalled();
      expect(blockedHttp.post).not.toHaveBeenCalled();
    } finally {
      await fs.rm(allowedDir, { recursive: true, force: true });
      await fs.rm(outsideDir, { recursive: true, force: true });
    }
  });
});

describe('bounded concurrency and deterministic ordering', () => {
  const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

  it('populatePlacementPages deduplicates repeated page keys, caps concurrent resolvePage calls, and preserves first-seen page order', async () => {
    const pageCount = 15;
    const http = fakeHttp('version');
    const original = http.get.getMockImplementation()!;
    let inFlight = 0;
    let maxInFlight = 0;
    const resolveCalls: string[] = [];

    // 15 unique version localizations, each referenced twice across image and video placements.
    const imgPlacements = Array.from({ length: pageCount }, (_, i) => ({
      type: 'appAssetLibraryPlacements',
      id: `pi-${i}`,
      attributes: { placementType: 'APP_SCREENSHOT', placementGroup: 'phone', state: 'PARENT_APPROVED' },
      relationships: { image: link('img'), appStoreVersionLocalization: link(`loc-${i}`) },
    }));
    const vidPlacements = Array.from({ length: pageCount }, (_, i) => ({
      type: 'appAssetLibraryPlacements',
      id: `pv-${i}`,
      attributes: { placementType: 'APP_PREVIEW', placementGroup: 'phone', state: 'PARENT_APPROVED' },
      relationships: { video: link('vid'), appStoreVersionLocalization: link(`loc-${pageCount - 1 - i}`) },
    }));

    http.get.mockImplementation(async (path: string, query?: any) => {
      if (path === '/v1/appAssetLibraryImages/img/placements') return { data: imgPlacements };
      if (path === '/v1/appAssetLibraryVideos/vid/placements') return { data: vidPlacements };
      const locMatch = path.match(/^\/v1\/appStoreVersionLocalizations\/(loc-\d+)$/);
      if (locMatch) {
        const id = locMatch[1];
        const idx = Number(id.split('-')[1]);
        resolveCalls.push(id);
        inFlight++;
        maxInFlight = Math.max(maxInFlight, inFlight);
        // Reverse delay so later pages finish first, verifying first-seen order is preserved.
        await sleep((pageCount - idx) * 2 + 5);
        inFlight--;
        return { data: withIncludes({ id, attributes: { locale: `en-${String(idx).padStart(2, '0')}` }, relationships: { appStoreVersion: link('v1') } }, query) };
      }
      return original(path, query);
    });

    const result: any = await executeMediaTool('media__list', pageArgs('library'), context(http));
    expect(resolveCalls).toHaveLength(pageCount);
    expect(new Set(resolveCalls).size).toBe(pageCount);
    expect(maxInFlight).toBeGreaterThan(1);
    expect(maxInFlight).toBeLessThanOrEqual(10);
    expect(result.pages.map((p: any) => p.id)).toEqual(Array.from({ length: pageCount }, (_, i) => `loc-${i}`));
  });

  it('populatePlacementPages validates all placement rows before calling resolvePage', async () => {
    const http = fakeHttp('version');
    const original = http.get.getMockImplementation()!;
    const resolveCalls: string[] = [];
    http.get.mockImplementation(async (path: string, query?: any) => {
      if (path === '/v1/appAssetLibraryImages/img/placements') {
        return {
          data: [
            { type: 'appAssetLibraryPlacements', id: 'p-ok', attributes: {}, relationships: { image: link('img'), appStoreVersionLocalization: link('loc-1') } },
            { type: 'appAssetLibraryPlacements', id: 'p-bad', attributes: {}, relationships: { image: link('other-img'), appStoreVersionLocalization: link('loc-2') } },
          ],
        };
      }
      if (path === '/v1/appAssetLibraryVideos/vid/placements') return { data: [] };
      if (path.startsWith('/v1/appStoreVersionLocalizations/loc-')) {
        resolveCalls.push(path);
      }
      return original(path, query);
    });

    await expect(executeMediaTool('media__list', pageArgs('library'), context(http))).rejects.toThrow(/is not for Hero image/);
    expect(resolveCalls).toEqual([]);
  });

  it('listMedia fetches multiple locale pages, missing assets, and reference data concurrently in deterministic order', async () => {
    const localeCount = 14;
    const locales = Array.from({ length: localeCount }, (_, i) => ({
      id: `loc-${i}`,
      attributes: { locale: `en-${String(i).padStart(2, '0')}` },
    }));
    const http = fakeHttp('version');
    const original = http.get.getMockImplementation()!;

    let placementsInFlight = 0;
    let maxPlacementsInFlight = 0;
    let missingAssetsInFlight = 0;
    let maxMissingAssetsInFlight = 0;
    let refInFlight = 0;
    let refOverlappedWithPlacements = false;
    const missingAssetCalls: string[] = [];

    http.get.mockImplementation(async (path: string, query?: any) => {
      if (path === '/v1/appStoreVersions/v1/appStoreVersionLocalizations') return { data: locales };
      const placementMatch = path.match(/^\/v1\/appStoreVersionLocalizations\/(loc-\d+)\/placements$/);
      if (placementMatch) {
        const id = placementMatch[1];
        const idx = Number(id.split('-')[1]);
        placementsInFlight++;
        if (refInFlight > 0) refOverlappedWithPlacements = true;
        maxPlacementsInFlight = Math.max(maxPlacementsInFlight, placementsInFlight);
        await sleep((localeCount - idx) * 2 + 10);
        placementsInFlight--;
        // Share 7 missing assets across 14 locales (each asset appears on 2 locales) to test deduplication + concurrency.
        const assetId = `missing-img-${idx % 7}`;
        return {
          data: [{
            type: 'appAssetLibraryPlacements',
            id: `p-${idx}`,
            attributes: { placementType: 'APP_SCREENSHOT', placementGroup: 'phone', state: 'PARENT_APPROVED' },
            relationships: { image: link(assetId) },
          }],
          included: [],
        };
      }
      const assetMatch = path.match(/^\/v1\/appAssetLibraryImages\/(missing-img-\d+)$/);
      if (assetMatch) {
        const assetId = assetMatch[1];
        const idx = Number(assetId.split('-')[2]);
        missingAssetCalls.push(assetId);
        missingAssetsInFlight++;
        maxMissingAssetsInFlight = Math.max(maxMissingAssetsInFlight, missingAssetsInFlight);
        await sleep((7 - idx) * 2 + 10);
        missingAssetsInFlight--;
        return { data: { type: 'appAssetLibraryImages', id: assetId, attributes: { fileName: `${assetId}.png`, referenceName: `Asset ${idx}`, state: 'COMPLETE' } } };
      }
      if (path === '/v1/appAssetLibraryRefData') {
        refInFlight++;
        await sleep(15);
        if (placementsInFlight > 0) refOverlappedWithPlacements = true;
        refInFlight--;
        return original(path, query);
      }
      return original(path, query);
    });

    const result: any = await executeMediaTool('media__list', { app: 'Example', target: 'version' }, context(http));
    expect(maxPlacementsInFlight).toBeGreaterThan(1);
    expect(maxPlacementsInFlight).toBeLessThanOrEqual(10);
    expect(refOverlappedWithPlacements).toBe(true);
    expect(missingAssetCalls).toHaveLength(7);
    expect(maxMissingAssetsInFlight).toBeGreaterThan(1);
    expect(maxMissingAssetsInFlight).toBeLessThanOrEqual(10);

    // Exact original locale and first-seen asset order preserved despite reverse delays.
    expect(result.pages.map((p: any) => p.id)).toEqual(Array.from({ length: localeCount }, (_, i) => `loc-${i}`));
    expect(result.assets.map((a: any) => a.id)).toEqual(Array.from({ length: 7 }, (_, i) => `missing-img-${i}`));
    expect(result.assets[0].placements.map((p: any) => p.id)).toEqual(['p-0', 'p-7']);
  });

  it('checkedPlacements fetches library placement_ids concurrently while preserving ids order', async () => {
    const count = 15;
    const ids = Array.from({ length: count }, (_, i) => `p-${i}`);
    const http = fakeHttp('version');
    const original = http.get.getMockImplementation()!;
    let inFlight = 0;
    let maxInFlight = 0;

    http.get.mockImplementation(async (path: string, query?: any) => {
      const m = path.match(/^\/v1\/appAssetLibraryPlacements\/(p-\d+)$/);
      if (m) {
        const id = m[1];
        const idx = Number(id.split('-')[1]);
        inFlight++;
        maxInFlight = Math.max(maxInFlight, inFlight);
        // Reverse delay so later IDs resolve first.
        await sleep((count - idx) * 2 + 5);
        inFlight--;
        return {
          data: withIncludes({
            type: 'appAssetLibraryPlacements',
            id,
            attributes: { placementType: 'APP_SCREENSHOT', placementGroup: 'phone', state: 'PARENT_APPROVED' },
            relationships: { image: link('img'), appStoreVersionLocalization: link('loc') },
          }, query),
        };
      }
      if (path === '/v1/appStoreVersionLocalizations/loc/placements') {
        return {
          data: ids.map((id) => ({
            type: 'appAssetLibraryPlacements',
            id,
            attributes: { placementType: 'APP_SCREENSHOT', placementGroup: 'phone', state: 'PARENT_APPROVED' },
            relationships: { image: link('img') },
          })),
        };
      }
      return original(path, query);
    });

    const result: any = await executeMediaTool(
      'media__arrange',
      { app: 'Example', target: 'library', action: 'reorder', placement_ids: ids, placement_group: 'phone' },
      context(http, { dryRun: true })
    );
    expect(maxInFlight).toBeGreaterThan(1);
    expect(maxInFlight).toBeLessThanOrEqual(10);
    expect(result.wouldSend[0].body.data.relationships.orderedPlacements.data.map((r: any) => r.id)).toEqual(ids);
  });
});
