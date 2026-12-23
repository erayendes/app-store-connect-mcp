import { describe, it, expect, vi } from 'vitest';
import { gzipSync } from 'node:zlib';
import {
  ANALYTICS_TOOLS,
  executeAnalyticsTool,
  type AnalyticsContext,
} from '../src/tools/analytics.js';

/**
 * The chain the macro exists to collapse, and the two states that look like
 * failures from outside: a request that has produced nothing yet, and an
 * instance split across more than one segment.
 */
function fakeHttp(
  opts: {
    segments?: number;
    stopped?: boolean;
    instances?: any[];
    /** Put the wanted report on page two, where a single-page read cannot see it. */
    reportsOnSecondPage?: boolean;
  } = {}
) {
  const segments = opts.segments ?? 2;
  const get = vi.fn(async (path: string, query?: any) => {
    if (path === '/v1/apps') {
      return { data: [{ id: 'app-1', attributes: { name: 'Ask Quran' } }] };
    }
    if (opts.reportsOnSecondPage && path.endsWith('/reports')) {
      return {
        data: [{ id: 'rep-9', attributes: { name: 'Something Else', category: 'APP_USAGE' } }],
        links: { next: 'https://api.appstoreconnect.apple.com/v1/reports?cursor=2' },
      };
    }
    if (opts.reportsOnSecondPage && path.includes('cursor=2')) {
      return {
        data: [
          { id: 'rep-1', attributes: { name: 'App Store Installations', category: 'APP_USAGE' } },
        ],
      };
    }
    if (path.endsWith('/analyticsReportRequests')) {
      return {
        data: [
          {
            id: 'req-1',
            attributes: { accessType: 'ONGOING', stoppedDueToInactivity: opts.stopped ?? false },
          },
        ],
      };
    }
    if (path.endsWith('/reports')) {
      const all = [
        { id: 'rep-1', attributes: { name: 'App Store Installations', category: 'APP_USAGE' } },
        { id: 'rep-2', attributes: { name: 'App Store Purchases', category: 'COMMERCE' } },
      ];
      const wanted = query?.['filter[category]'];
      return { data: wanted ? all.filter((r) => r.attributes.category === wanted) : all };
    }
    if (path.endsWith('/instances')) {
      return {
        data:
          opts.instances ??
          // Deliberately out of order: the macro must pick the newest date, not
          // the first row Apple happens to send.
          [
            { id: 'inst-old', attributes: { granularity: 'DAILY', processingDate: '2026-08-01' } },
            { id: 'inst-new', attributes: { granularity: 'DAILY', processingDate: '2026-08-08' } },
          ],
      };
    }
    if (path.endsWith('/segments')) {
      return { data: Array.from({ length: segments }, (_, i) => ({ id: `seg-${i}` })) };
    }
    if (path.includes('/analyticsReportSegments/')) {
      const i = path.split('/').pop();
      return { data: { attributes: { url: `https://data.apple.com/${i}`, sizeInBytes: 10 } } };
    }
    return { data: [] };
  });

  const downloaded: string[] = [];
  const downloadAsset = vi.fn(async (url: string) => {
    downloaded.push(url);
    const n = Number(url.split('-').pop());
    // Each segment carries the same headers and a distinct row, which is how a
    // caller that reads only the first would produce a partial answer.
    return gzipSync(Buffer.from(`Date\tInstalls\n2026-08-0${n + 1}\t${(n + 1) * 100}\n`, 'utf-8'));
  });

  // Mirrors AscHttpClient.collect: follow links.next until the collection ends.
  const collect = vi.fn(async (path: string, query?: any) => {
    const items: any[] = [];
    let res: any = await get(path, query);
    for (;;) {
      if (Array.isArray(res?.data)) items.push(...res.data);
      else if (res?.data) items.push(res.data);
      const next = res?.links?.next;
      if (!next) break;
      res = await get(next);
    }
    return { items, pagesFetched: 1, hasMore: false, nextUrl: undefined };
  });

  return { http: { get, collect, downloadAsset }, downloaded };
}

const ctx = (http: unknown) => ({ http }) as unknown as AnalyticsContext;

describe('analytics__get_report', () => {
  it('declares a read-only tool with an outputSchema', () => {
    const tool = ANALYTICS_TOOLS[0];
    expect(tool.annotations?.readOnlyHint).toBe(true);
    expect(tool.outputSchema?.type).toBe('object');
  });

  it('walks the whole chain and returns rows, not a URL', async () => {
    const { http, downloaded } = fakeHttp();
    const result: any = await executeAnalyticsTool(
      'analytics__get_report',
      { app: 'Ask Quran', report: 'App Store Installations' },
      ctx(http)
    );

    expect(result.report).toBe('App Store Installations');
    // Newest instance, not the first one in the response.
    expect(result.processingDate).toBe('2026-08-08');
    expect(result.headers).toEqual(['Date', 'Installs']);
    // Both segments stitched — reading only the first is the silent-partial bug.
    expect(result.segments).toBe(2);
    expect(downloaded).toHaveLength(2);
    expect(result.rows).toEqual([
      { Date: '2026-08-01', Installs: '100' },
      { Date: '2026-08-02', Installs: '200' },
    ]);
    expect(result.totalRows).toBe(2);
    expect(result.truncated).toBe(false);
  });

  it('lists what is available when no report is named', async () => {
    const { http, downloaded } = fakeHttp();
    const result: any = await executeAnalyticsTool(
      'analytics__get_report',
      { app: 'Ask Quran' },
      ctx(http)
    );
    expect(result.available).toEqual([
      { name: 'App Store Installations', category: 'APP_USAGE' },
      { name: 'App Store Purchases', category: 'COMMERCE' },
    ]);
    expect(downloaded).toEqual([]);
  });

  it('narrows by category', async () => {
    const { http } = fakeHttp();
    const result: any = await executeAnalyticsTool(
      'analytics__get_report',
      { app: 'Ask Quran', category: 'COMMERCE' },
      ctx(http)
    );
    expect(result.available).toEqual([{ name: 'App Store Purchases', category: 'COMMERCE' }]);
  });

  it('says an ambiguous name is ambiguous instead of guessing', async () => {
    const { http } = fakeHttp();
    await expect(
      executeAnalyticsTool('analytics__get_report', { app: 'Ask Quran', report: 'app store' }, ctx(http))
    ).rejects.toThrow(/matches 2 reports/);
  });

  it('explains that no active request means Apple produces nothing', async () => {
    const { http } = fakeHttp({ stopped: true });
    await expect(
      executeAnalyticsTool('analytics__get_report', { app: 'Ask Quran' }, ctx(http))
    ).rejects.toThrow(/no active analytics report request/);
  });

  it('names the lag when an instance does not exist yet', async () => {
    const { http } = fakeHttp({ instances: [] });
    await expect(
      executeAnalyticsTool(
        'analytics__get_report',
        { app: 'Ask Quran', report: 'App Store Installations' },
        ctx(http)
      )
    ).rejects.toThrow(/lag of a day or more/);
  });

  it('caps rows and says so', async () => {
    const { http } = fakeHttp();
    const result: any = await executeAnalyticsTool(
      'analytics__get_report',
      { app: 'Ask Quran', report: 'App Store Installations', max_rows: 1 },
      ctx(http)
    );
    expect(result.rows).toHaveLength(1);
    expect(result.truncated).toBe(true);
    expect(result.note).toMatch(/Showing 1 of 2 rows/);
  });

  it('treats a nonsense max_rows as the default instead of slicing backwards', async () => {
    // `slice(0, -1)` silently drops the last row, which reads as a short answer
    // rather than a rejected argument.
    const { http } = fakeHttp();
    const result: any = await executeAnalyticsTool(
      'analytics__get_report',
      { app: 'Ask Quran', report: 'App Store Installations', max_rows: -1 },
      ctx(http)
    );
    expect(result.rows).toHaveLength(2);
    expect(result.truncated).toBe(false);
  });

  it('finds a report that only appears on the second page', async () => {
    const { http } = fakeHttp({ reportsOnSecondPage: true });
    const result: any = await executeAnalyticsTool(
      'analytics__get_report',
      { app: 'Ask Quran', report: 'App Store Installations' },
      ctx(http)
    );
    expect(result.report).toBe('App Store Installations');
  });

  it('lists reports concurrently across live requests with bounded concurrency and deterministic order', async () => {
    const requestIds = ['req-0', 'req-1', 'req-2', 'req-3', 'req-4', 'req-5'];
    let inFlight = 0;
    let maxInFlight = 0;

    const get = vi.fn(async (path: string) => {
      if (path === '/v1/apps') {
        return { data: [{ id: 'app-1', attributes: { name: 'Ask Quran' } }] };
      }
      if (path.endsWith('/analyticsReportRequests')) {
        return {
          data: requestIds.map((id) => ({
            id,
            attributes: { accessType: 'ONGOING', stoppedDueToInactivity: false },
          })),
        };
      }
      const match = path.match(/\/v1\/analyticsReportRequests\/(req-\d+)\/reports$/);
      if (match) {
        const idx = Number(match[1].split('-')[1]);
        inFlight++;
        maxInFlight = Math.max(maxInFlight, inFlight);
        // Earlier requests finish slower so order must come from batching, not arrival order.
        await new Promise((r) => setTimeout(r, (6 - idx) * 5));
        inFlight--;
        return {
          data: [
            {
              id: `rep-${idx}`,
              attributes: { name: `Report ${idx}`, category: 'APP_USAGE' },
            },
          ],
        };
      }
      return { data: [] };
    });

    const collect = vi.fn(async (path: string) => {
      const res: any = await get(path);
      return { items: res?.data ?? [], pagesFetched: 1, hasMore: false, nextUrl: undefined };
    });

    const result: any = await executeAnalyticsTool(
      'analytics__get_report',
      { app: 'Ask Quran' },
      ctx({ get, collect, downloadAsset: vi.fn() })
    );

    expect(maxInFlight).toBeGreaterThanOrEqual(2);
    expect(maxInFlight).toBeLessThanOrEqual(4);
    expect(result.available).toEqual(
      requestIds.map((_, i) => ({ name: `Report ${i}`, category: 'APP_USAGE' }))
    );
  });

  it('fetches segments concurrently with bounded in-flight count and preserves row order', async () => {
    const segmentCount = 6;
    let inFlight = 0;
    let maxInFlight = 0;

    const get = vi.fn(async (path: string) => {
      if (path === '/v1/apps') {
        return { data: [{ id: 'app-1', attributes: { name: 'Ask Quran' } }] };
      }
      if (path.endsWith('/analyticsReportRequests')) {
        return {
          data: [{ id: 'req-1', attributes: { accessType: 'ONGOING', stoppedDueToInactivity: false } }],
        };
      }
      if (path.endsWith('/reports')) {
        return {
          data: [{ id: 'rep-1', attributes: { name: 'App Store Installations', category: 'APP_USAGE' } }],
        };
      }
      if (path.endsWith('/instances')) {
        return {
          data: [{ id: 'inst-1', attributes: { granularity: 'DAILY', processingDate: '2026-08-08' } }],
        };
      }
      if (path.endsWith('/segments')) {
        return { data: Array.from({ length: segmentCount }, (_, i) => ({ id: `seg-${i}` })) };
      }
      if (path.includes('/analyticsReportSegments/')) {
        const segId = path.split('/').pop()!;
        const idx = Number(segId.split('-')[1]);
        inFlight++;
        maxInFlight = Math.max(maxInFlight, inFlight);
        await new Promise((r) => setTimeout(r, (segmentCount - idx) * 4));
        inFlight--;
        return { data: { attributes: { url: `https://data.apple.com/${segId}`, sizeInBytes: 10 } } };
      }
      return { data: [] };
    });

    const downloadAsset = vi.fn(async (url: string) => {
      const idx = Number(url.split('-').pop());
      inFlight++;
      maxInFlight = Math.max(maxInFlight, inFlight);
      await new Promise((r) => setTimeout(r, (segmentCount - idx) * 4));
      inFlight--;
      return gzipSync(Buffer.from(`Date\tInstalls\n2026-08-0${idx + 1}\t${idx}\n`, 'utf-8'));
    });

    const collect = vi.fn(async (path: string) => {
      const res: any = await get(path);
      return { items: res?.data ?? [], pagesFetched: 1, hasMore: false, nextUrl: undefined };
    });

    const result: any = await executeAnalyticsTool(
      'analytics__get_report',
      { app: 'Ask Quran', report: 'App Store Installations' },
      ctx({ get, collect, downloadAsset })
    );

    expect(maxInFlight).toBeGreaterThanOrEqual(2);
    expect(maxInFlight).toBeLessThanOrEqual(4);
    expect(result.segments).toBe(6);
    expect(result.rows.map((r: any) => r.Installs)).toEqual(['0', '1', '2', '3', '4', '5']);
    expect(result.truncated).toBe(false);
  });

  it('stops fetching remaining segment batches early once totalRows exceeds max_rows', async () => {
    const segmentCount = 10;
    const rowsPerSegment = 60;
    const fetchedSegments: string[] = [];
    const downloadedUrls: string[] = [];

    const makeTsv = (segIdx: number, count: number) => {
      const lines = ['Seg\tRow'];
      for (let i = 0; i < count; i++) lines.push(`${segIdx}\t${i}`);
      return gzipSync(Buffer.from(lines.join('\n') + '\n', 'utf-8'));
    };

    const get = vi.fn(async (path: string) => {
      if (path === '/v1/apps') return { data: [{ id: 'app-1', attributes: { name: 'Ask Quran' } }] };
      if (path.endsWith('/analyticsReportRequests')) {
        return { data: [{ id: 'req-1', attributes: { accessType: 'ONGOING', stoppedDueToInactivity: false } }] };
      }
      if (path.endsWith('/reports')) {
        return { data: [{ id: 'rep-1', attributes: { name: 'App Store Installations', category: 'APP_USAGE' } }] };
      }
      if (path.endsWith('/instances')) {
        return { data: [{ id: 'inst-1', attributes: { granularity: 'DAILY', processingDate: '2026-08-08' } }] };
      }
      if (path.endsWith('/segments')) {
        return { data: Array.from({ length: segmentCount }, (_, i) => ({ id: `seg-${i}` })) };
      }
      if (path.includes('/analyticsReportSegments/')) {
        const segId = path.split('/').pop()!;
        fetchedSegments.push(segId);
        return { data: { attributes: { url: `https://data.apple.com/${segId}`, sizeInBytes: 100 } } };
      }
      return { data: [] };
    });

    const downloadAsset = vi.fn(async (url: string) => {
      downloadedUrls.push(url);
      const idx = Number(url.split('-').pop());
      return makeTsv(idx, rowsPerSegment);
    });

    const collect = vi.fn(async (path: string) => {
      const res: any = await get(path);
      return { items: res?.data ?? [], pagesFetched: 1, hasMore: false, nextUrl: undefined };
    });

    const result: any = await executeAnalyticsTool(
      'analytics__get_report',
      { app: 'Ask Quran', report: 'App Store Installations', max_rows: 200 },
      ctx({ get, collect, downloadAsset })
    );

    // First batch of 4 segments yields 240 rows (> 200), so the remaining 6 segments are not fetched.
    expect(fetchedSegments).toEqual(['seg-0', 'seg-1', 'seg-2', 'seg-3']);
    expect(downloadedUrls).toHaveLength(4);
    expect(result.segments).toBe(4);
    expect(result.rows).toHaveLength(200);
    expect(result.totalRows).toBe(240);
    expect(result.truncated).toBe(true);
    expect(result.note).toMatch(/Showing 200 of 240\+ rows/);
    expect(result.note).toMatch(/6 remaining segments not fetched/);
  });

  it('continues past an exact max_rows boundary so truncated stays accurate', async () => {
    const makeHttpWithSegmentRowCounts = (counts: number[]) => {
      const fetchedSegments: string[] = [];
      const get = vi.fn(async (path: string) => {
        if (path === '/v1/apps') return { data: [{ id: 'app-1', attributes: { name: 'Ask Quran' } }] };
        if (path.endsWith('/analyticsReportRequests')) {
          return { data: [{ id: 'req-1', attributes: { accessType: 'ONGOING', stoppedDueToInactivity: false } }] };
        }
        if (path.endsWith('/reports')) {
          return { data: [{ id: 'rep-1', attributes: { name: 'App Store Installations', category: 'APP_USAGE' } }] };
        }
        if (path.endsWith('/instances')) {
          return { data: [{ id: 'inst-1', attributes: { granularity: 'DAILY', processingDate: '2026-08-08' } }] };
        }
        if (path.endsWith('/segments')) {
          return { data: counts.map((_, i) => ({ id: `seg-${i}` })) };
        }
        if (path.includes('/analyticsReportSegments/')) {
          const segId = path.split('/').pop()!;
          fetchedSegments.push(segId);
          return { data: { attributes: { url: `https://data.apple.com/${segId}`, sizeInBytes: 10 } } };
        }
        return { data: [] };
      });
      const downloadAsset = vi.fn(async (url: string) => {
        const idx = Number(url.split('-').pop());
        const lines = ['Seg\tRow'];
        for (let i = 0; i < counts[idx]; i++) lines.push(`${idx}\t${i}`);
        return gzipSync(Buffer.from(lines.join('\n') + '\n', 'utf-8'));
      });
      const collect = vi.fn(async (path: string) => {
        const res: any = await get(path);
        return { items: res?.data ?? [], pagesFetched: 1, hasMore: false, nextUrl: undefined };
      });
      return { http: { get, collect, downloadAsset }, fetchedSegments };
    };

    // Batch 1 sums to exactly 200; batch 2 has 0 rows -> not truncated.
    const exactNoMore = makeHttpWithSegmentRowCounts([50, 50, 50, 50, 0, 0]);
    const resExact: any = await executeAnalyticsTool(
      'analytics__get_report',
      { app: 'Ask Quran', report: 'App Store Installations', max_rows: 200 },
      ctx(exactNoMore.http)
    );
    expect(exactNoMore.fetchedSegments).toHaveLength(6);
    expect(resExact.rows).toHaveLength(200);
    expect(resExact.totalRows).toBe(200);
    expect(resExact.truncated).toBe(false);

    // Batch 1 sums to exactly 200; batch 2 has 10 more rows -> truncated is true.
    const exactWithMore = makeHttpWithSegmentRowCounts([50, 50, 50, 50, 10, 0]);
    const resMore: any = await executeAnalyticsTool(
      'analytics__get_report',
      { app: 'Ask Quran', report: 'App Store Installations', max_rows: 200 },
      ctx(exactWithMore.http)
    );
    expect(exactWithMore.fetchedSegments).toHaveLength(6);
    expect(resMore.rows).toHaveLength(200);
    expect(resMore.totalRows).toBe(210);
    expect(resMore.truncated).toBe(true);
    expect(resMore.note).toMatch(/Showing 200 of 210 rows/);
  });

  it('skips segments without a download URL and throws when every segment lacks a URL', async () => {
    const makeHttpWithUrls = (urls: Array<string | undefined>) => {
      const get = vi.fn(async (path: string) => {
        if (path === '/v1/apps') return { data: [{ id: 'app-1', attributes: { name: 'Ask Quran' } }] };
        if (path.endsWith('/analyticsReportRequests')) {
          return { data: [{ id: 'req-1', attributes: { accessType: 'ONGOING', stoppedDueToInactivity: false } }] };
        }
        if (path.endsWith('/reports')) {
          return { data: [{ id: 'rep-1', attributes: { name: 'App Store Installations', category: 'APP_USAGE' } }] };
        }
        if (path.endsWith('/instances')) {
          return { data: [{ id: 'inst-1', attributes: { granularity: 'DAILY', processingDate: '2026-08-08' } }] };
        }
        if (path.endsWith('/segments')) {
          return { data: urls.map((_, i) => ({ id: `seg-${i}` })) };
        }
        if (path.includes('/analyticsReportSegments/')) {
          const idx = Number(path.split('-').pop());
          return { data: { attributes: { url: urls[idx], sizeInBytes: 10 } } };
        }
        return { data: [] };
      });
      const downloadAsset = vi.fn(async (url: string) => {
        const idx = Number(url.split('-').pop());
        return gzipSync(Buffer.from(`Date\tInstalls\n2026-08-0${idx + 1}\t${idx}\n`, 'utf-8'));
      });
      const collect = vi.fn(async (path: string) => {
        const res: any = await get(path);
        return { items: res?.data ?? [], pagesFetched: 1, hasMore: false, nextUrl: undefined };
      });
      return { get, collect, downloadAsset };
    };

    const partial = makeHttpWithUrls([
      'https://data.apple.com/seg-0',
      undefined,
      'https://data.apple.com/seg-2',
      undefined,
      'https://data.apple.com/seg-4',
    ]);
    const res: any = await executeAnalyticsTool(
      'analytics__get_report',
      { app: 'Ask Quran', report: 'App Store Installations' },
      ctx(partial)
    );
    expect(res.segments).toBe(3);
    expect(res.rows.map((r: any) => r.Installs)).toEqual(['0', '2', '4']);

    const allMissing = makeHttpWithUrls([undefined, undefined, undefined]);
    await expect(
      executeAnalyticsTool(
        'analytics__get_report',
        { app: 'Ask Quran', report: 'App Store Installations' },
        ctx(allMissing)
      )
    ).rejects.toThrow(/carried a download URL/);
  });

  it('propagates HTTP errors from concurrent report listing and segment batches', async () => {
    const failingListGet = vi.fn(async (path: string) => {
      if (path === '/v1/apps') return { data: [{ id: 'app-1', attributes: { name: 'Ask Quran' } }] };
      if (path.endsWith('/analyticsReportRequests')) {
        return {
          data: [
            { id: 'req-0', attributes: { accessType: 'ONGOING', stoppedDueToInactivity: false } },
            { id: 'req-1', attributes: { accessType: 'ONGOING', stoppedDueToInactivity: false } },
          ],
        };
      }
      if (path.includes('/req-1/reports')) throw new Error('reports boom');
      return { data: [] };
    });
    const failingListCollect = vi.fn(async (path: string) => {
      const res: any = await failingListGet(path);
      return { items: res?.data ?? [], pagesFetched: 1, hasMore: false, nextUrl: undefined };
    });

    await expect(
      executeAnalyticsTool(
        'analytics__get_report',
        { app: 'Ask Quran' },
        ctx({ get: failingListGet, collect: failingListCollect, downloadAsset: vi.fn() })
      )
    ).rejects.toThrow('reports boom');

    const { http } = fakeHttp({ segments: 4 });
    http.downloadAsset.mockImplementation(async (url: string) => {
      if (url.endsWith('seg-2')) throw new Error('download boom');
      return gzipSync(Buffer.from('Date\tInstalls\n2026-08-01\t10\n', 'utf-8'));
    });

    await expect(
      executeAnalyticsTool(
        'analytics__get_report',
        { app: 'Ask Quran', report: 'App Store Installations' },
        ctx(http)
      )
    ).rejects.toThrow('download boom');
  });
});
