# Heimdall — App Store Connect MCP

**App Store Connect hesabınızın tamamı, tek bir uygulamada.**

[![Yerli üretim](https://img.shields.io/badge/YERL%C4%B0%20%C3%9CRET%C4%B0M-red?style=flat&label=%F0%9F%A4%9D&color=red&link=https%3A%2F%2Fmilowda.com)](https://milowda.com) [![Node.js ≥ 20.19](https://img.shields.io/badge/node-%E2%89%A5%2020.19-brightgreen?style=flat&logo=nodedotjs&logoColor=white)](https://nodejs.org) [![npm version](https://img.shields.io/npm/v/%40erayendes%2Fasc-mcp.svg)](https://www.npmjs.com/package/@erayendes/asc-mcp) [![GitHub stars](https://img.shields.io/github/stars/erayendes/app-store-connect-mcp?style=flat)](https://github.com/erayendes/app-store-connect-mcp/stargazers) [![npm downloads](https://img.shields.io/npm/dm/%40erayendes%2Fasc-mcp.svg)](https://www.npmjs.com/package/@erayendes/asc-mcp) [![CI](https://github.com/erayendes/app-store-connect-mcp/actions/workflows/ci.yml/badge.svg)](https://github.com/erayendes/app-store-connect-mcp/actions/workflows/ci.yml) [![Lisans: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](../LICENSE) [![Cursor'a kurun](https://img.shields.io/badge/Cursor-000000?style=flat&logo=cursor&logoColor=white)](https://cursor.com/en/install-mcp?name=ASC-Default&config=eyJjb21tYW5kIjoibnB4IiwiYXJncyI6WyIteSIsIkBlcmF5ZW5kZXMvYXNjLW1jcCJdfQ==) [![VS Code'a kurun](https://img.shields.io/badge/VS_Code-0098FF?style=flat&logo=visualstudiocode&logoColor=white)](https://insiders.vscode.dev/redirect/mcp/install?name=ASC-Default&config=%7B%22command%22%3A%22npx%22%2C%22args%22%3A%5B%22-y%22%2C%22%40erayendes%2Fasc-mcp%22%5D%7D) [![erayendes/app-store-connect-mcp MCP server](https://glama.ai/mcp/servers/erayendes/app-store-connect-mcp/badges/score.svg)](https://glama.ai/mcp/servers/erayendes/app-store-connect-mcp) [![Buy me a coffee](https://img.shields.io/badge/Buy_me_a_coffee-FFDD00?style=flat&logo=buymeacoffee&logoColor=black)](https://buymeacoffee.com/erayendes)

🇬🇧 [English](../README.md) · 🇹🇷 Türkçe

> Heimdall'ı birkaç ay önce yayınladım. O günden bu yana npm'den **10.000'den fazla indirildi**; yalnızca son bir ayda 3.600'den fazla. GitHub'da **60'ı aşkın yıldız** topladı ve 4 ayda **41 sürüm** çıktı. Bu ilgi için hepinize teşekkür ederim.

**Sorun yanıtlasın, isteyin yapsın.**

> - *"Bu haftanın 1 yıldızlı yorumlarını özetleyin ve cevap taslakları hazırlayın."*
> - *"Hangi build'ler incelemede takıldı?"*
> - *"Bu aboneliğin fiyatını her ülkede artırın."*
> - *"Bu abonelik her ülkede kaça?"*
> - *"Mağaza sayfasında hangi ekran görüntüleri var?"*
> - *"42 numaralı build'i Internal ve External gruplarına atayın."*
> - *"Xcode Cloud build'im neden patladı?"*

Yani App Store Connect ekranlarında yapabildiğiniz işlerin neredeyse tamamını artık yapay zekâya söyleyerek yaptırabilirsiniz. Daha fazla kullanım örneği için [Rehber](GUIDE_tr.md#örnekler)i inceleyin.

<!-- Absolute URL on purpose: npm does not rewrite relative image paths. -->
<img src="https://raw.githubusercontent.com/erayendes/app-store-connect-mcp/main/assets/demo.gif" alt="Bir yapay zekâya aboneliğin dünya genelindeki fiyatı soruluyor; Heimdall tek araç çağrısıyla cevaplıyor" width="720">

<sub>Gerçek bir yapay zekâ oturumu, hızlandırılmış. Hesap, kayıt herkese açık olabilsin diye temsili bir hesap.</sub>

### Heimdall

Apple'ın kendi OpenAPI spesifikasyonu (**App Store Connect API** ve **App Store Server API (StoreKit 2)**) kullanılarak oluşturulmuş **14 profil altında 51 alt profil ve 790 araç** içeren tek bir pakettir; her profil kendi küçük MCP sunucusu olarak çalışır.

Apple'ın API'sinde 1040 işlem var. Heimdall, Apple'ın kullanımdan kaldırdığı ya da yeni sürümüyle değiştirdiği 185 tanesini ve aynı işi yapan ya da hiçbir işe yaramayan 19 tanesini dışarıda bırakıyor. 

Kalan 836 işlemden 738'ü araca dönüşüyor. Üstüne elle yazılmış 52 araç ekleniyor. Toplam 790 araç. Geri kalan 98 işlemi, birkaç ham çağrının işini tek çağrıda yapan medya araçları karşılıyor. 

_Kulağa ne kadar karışık geliyor değil mi? Ama sizin bunları düşünmenize gerek yok. Sadece yapay zekâya yapmasını istediğiniz işi verin._

**Heimdall, API'nin tamamını yaptığınız işe göre bölerek verir.** Sürümler, TestFlight, abonelikler ve uygulama içi satın almalar, mağaza sayfası ve yorumlar, Game Center, Xcode Cloud, provisioning, webhook'lar, satış ve finans raporları: her biri bir profil. 

Büyük profiller alt profillere ayrılır; örneğin `monetization:subscription` yalnızca abonelikleri yükler, gelirle ilgili diğer araçları getirmez. **İstediklerinizi siz seçersiniz** ve istediğiniz zaman ekleyip çıkarırsınız.

Hangi profilin neyi kapsadığını, araç araç görmek için [Profiller](PROFILES_tr.md) dokümanına bakabilirsiniz.
Ama örneğin *"in-app event için bir araç var mı?"* diye sorarsanız Heimdall o aracın hangi profilde olduğunu zaten söyler.

Eğer **hangi profile ihtiyacınız olduğundan emin değilseniz** [başlangıç paketleri](PROFILES_tr.md#başlangıç-paketleri) işinize yarayabilir.

### Yerelde çalışır

**Heimdall yerelde çalışır**. App Store Connect için gerekli olan anahtarı macOS'ta Keychain'den okur. Kısa ömürlü bir token imzalar ve doğrudan Apple ile konuşur. Arada hiçbir şey olmaz, anahtarınız sadece sizde kalır.

```mermaid
flowchart LR
  ai["Yapay zekâ uygulamanız"] -->|"stdio, ağ yok"| h
  subgraph mac["Bilgisayarınız"]
    h["Heimdall<br/>salt okunur modda yazma araçları görünmez"] --> gate["Riskli işlemlerde önce sorar"]
    gate --> rl["İstekleri Apple'ın<br/>hız sınırının altında tutar"]
    rl --> sign["20 dakikalık token imzalar"]
    kc[("Keychain")] -.->|"anahtar, gerektiğinde okunur"| sign
  end
  sign -->|HTTPS| apple["App Store Connect API"]
```

> [!NOTE]
> Anahtara en az yetkiyi vermeye çalışın. App Store Connect [rol yetkileri](ROLES_tr.md)ni incelediğinizden emin olun.

### Telemetri

Heimdall anonim kullanım istatistikleri toplar. Böylece geliştirici hangi araçların önemli olduğunu ve hangi hataların çıktığını görür. Bu veriler Google Analytics'e gönderilir.

- **Gönderilenler:** Heimdall sürümü ve kanalı (stable ya da beta), profil, çağrılan her aracın adı, başarılı olup olmadığı, ne kadar sürdüğü ("1 sn altı" gibi süre aralıkları halinde), hata türü (auth, forbidden, agreement, rate limit, conflict ya da other), yapay zekâ uygulamanızın adı ve ana sürümü, işletim sistemi, Node ana sürümü ve ilk çalıştırmada üretilen rastgele bir kimlik.
- **Hiç gönderilmeyenler:** ne sorduğunuz, araç argümanları, dosya yolları, uygulama ya da proje adları, App Store kimlikleri, e-posta adresleri, anahtarlar ve Apple'ın hata mesajları.
- **Kapatma:** yapay zekâ uygulamanızın ortam değişkenlerinde `HEIMDALL_TELEMETRY=0` (ya da `DO_NOT_TRACK=1`) tanımlayın. CI'da, testlerde ve Heimdall bir git deposundan çalışırken de kapalıdır.

İlk çalıştırmada stderr'e bununla ilgili tek satırlık bir bilgi yazdırılır. `setup --web`, Google Analytics betiğini yalnızca telemetri açıkken yükler ve sayfanın tek kullanımlık bağlantı kodunu Google'a hiç göndermez. Ayrıntılar [gizlilik](PRIVACY.md) sayfasında.

### Riskli işlemlerde önce sorar

Fiyat değiştirmek, birine Admin yetkisi vermek ya da bir şeyi silmek istediğinizde önce onay ister ve neyin değişeceğini gösterir. 

```mermaid
flowchart LR
  w["Bir yazma işlemi"] --> q{"Neyi<br/>değiştiriyor?"}
  q -->|"para, silme,<br/>imzalama, erişim"| c["CONFIRM yazarsınız"]
  q -->|"müşteriye, oyuncuya<br/>ya da testçiye ulaşır"| y["Evet ya da hayır dersiniz"]
  q -->|"diğer her şey"| a["Yapay zekâ uygulamanızın onayı"]
```

**Yapay zekâ uygulamanız soruyu gösteremiyorsa** Heimdall, Mac'te kendi penceresiyle sorar. Yapay zekâ bu pencereyi ne görebilir ne de basabilir; siz cevap verene kadar bekler.

<img src="https://raw.githubusercontent.com/erayendes/app-store-connect-mcp/main/assets/confirm-alert.png" alt="Heimdall'ın Mac'teki onay penceresi, standart bir macOS uyarısı: Set the price of com.example.nimbus.pro.weekly in every country from 4.99 in United States? Nimbus Notes, abonelik; mümkün olan en kısa sürede başlar; diğer ülkeler Apple'ın karşılık fiyatını alır; mevcut aboneler fiyatlarını korur. Düğmeler: Cancel ve Set." width="360">

Detaylar için → [Güvenlik](../.github/SECURITY.md#türkçe).

### Kurulum

Tek komut.

```bash
npx -y @erayendes/asc-mcp setup
```

Komut size tarayıcıda mı terminalde mi devam etmek istediğinizi sorar. En iyi deneyim için tarayıcıyı öneririm.

Hesabınıza erişmek için bir [App Store Connect API anahtarı](SETUP_tr.md#api-anahtarı-oluşturun) gerekir. Heimdall seçtiğiniz araçlara göre anahtara hangi rolü vermeniz gerektiğini söyler. Yani anahtarı oluşturmadan da setup'ı başlatabilirsiniz. 

<!-- Absolute URL on purpose: npm does not rewrite relative image paths. -->
<img src="https://raw.githubusercontent.com/erayendes/app-store-connect-mcp/main/assets/setup-web.png" alt="Tarayıcıda kurulum, 1. adım: her profil araç sayısı ve token maliyetiyle" width="560">

<sub>Tarayıcıda kurulum: neye ihtiyacınız olduğunu seçin, yapay zekâya maliyetini seçtikçe görün. Dört adımın hepsi [Kurulum](SETUP_tr.md#kimlik-bilgisini-bir-kez-kaydedin--setup-sihirbazı) sayfasında.</sub>

Setup iki iş yapar: anahtarınızı kaydeder ve seçtiğiniz profilleri, yine seçtiğiniz yapay zekâ uygulamalarına kaydeder. 

İkinci kısmı yapay zekânız `register` ile sizin yerinize yapabilir; anahtarı ise her zaman siz, `setup` ile verirsiniz.

Heimdall'ı yapay zekânıza kurdurmak ya da [Xcode 27'de kullanmak](SETUP_tr.md#xcode-27de-heimdall-kullanmak) için diğer tüm kurulum detayları [Kurulum](SETUP_tr.md) dokümanında.

Bir şey yolunda gitmiyorsa `npx -y @erayendes/asc-mcp doctor` çalıştırın; hiçbir şeyi değiştirmeden kurulumu kontrol eder ve sıradaki adımı söyler.

Heimdall'ın neyi değiştirdiğini ve onu sizin mi yapay zekânın mı onayladığını görmek için `npx -y @erayendes/asc-mcp audit` çalıştırın: yazma kaydını tarayıcınızda bir sayfa olarak açar.

### Heimdall'ın yanında Mogut
Heimdall, App Store Connect hesabınızın içinde çalışır. App Store büyüme aracım [Mogut](https://github.com/erayendes/mogut) ise uygulamanızın çevresindeki pazara bakar: anahtar kelime araştırması, rakip raporları, haftalar boyunca yorum trendleri ve ülkelerin satın alma gücüne göre fiyatlar. Yalnızca okur ve Heimdall'ın anahtarını kullanır; yeni bir anahtar gerekmez:

```
npx -y mogut setup
```

Heimdall'dan yalnızca Mogut'un yapabildiği bir şey istediğinizde Heimdall bunu söyler. Mogut kuruluysa hangi Mogut aracını kullanacağınızı söyler.

### İsim ve proje hakkında
**Heimdall**, İskandinav mitolojisinde Asgard ile **dokuz diyarı birbirine bağlayan gökkuşağı köprüsü** Bifröst'ün bekçisidir. Bu projedeki görevi, App Store Connect hesabınızı makinenize bağlayan yolları tutmak. Adını oradan alıyor.

Projeyi akşamları tek başıma geliştiriyorum ve ücretsiz, açık kaynak ve MIT lisanslı olarak yayınlıyorum.
Heimdall sizi App Store Connect panelinden kurtardıysa tam işlevini yerine getirmiş demektir.

### Lisans

[MIT](../LICENSE) © Eray Endes

[SECURITY.md](../.github/SECURITY.md#türkçe) | [SUPPORT.md](../.github/SUPPORT.md#türkçe) | [CHANGELOG.md](CHANGELOG.md#türkçe) | [CONTRIBUTING.md](../.github/CONTRIBUTING.md#türkçe) | [CODE_OF_CONDUCT.md](../.github/CODE_OF_CONDUCT.md#türkçe) | [GOVERNANCE.md](../.github/GOVERNANCE.md#türkçe)

Heimdall, Apple Inc.'in yayımladığı App Store Connect OpenAPI spesifikasyonundan üretilir. App Store Connect, TestFlight, StoreKit, Xcode ve Game Center, Apple Inc.'in ticari markalarıdır. Bu proje Apple Inc. ile bağlantılı değildir.
