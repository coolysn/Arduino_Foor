# Gonsiori – Vesivärava ristmiku foorid

Asjade interneti kursuse lõputöö: liiklussüsteemi simulatsioon. Autor: Sophia Nikolajevski.

Projekt simuleerib Tallinnas Gonsiori ja Vesivärava tänava ristmikku Torupilli Selveri juures. Kogu ristmik on veebilehel: neli autofoori ja kolm jalakäijate foori koos nupuga. Autofoor **A1** on lisaks füüsiline: fooriLED-moodul papist karbis, mida juhib Arduino Uno. Veebileht otsustab, mis tuli põleb, ja saadab füüsilisele foorile käsud USB kaudu.

## Sisukord

1. [Ülevaade](#1-ülevaade)
2. [Ristmik ja liiklussuunad](#2-ristmik-ja-liiklussuunad)
3. [Režiimid ja ajastus](#3-režiimid-ja-ajastus)
4. [Elektriskeem](#4-elektriskeem)
5. [Andmete liikumise skeem](#5-andmete-liikumise-skeem)
6. [Füüsiline foor: karp](#6-füüsiline-foor-karp)
7. [Installijuhend](#7-installijuhend)
8. [Video kava](#8-video-kava)
9. [Kursuse nõuete täitmine](#9-kursuse-nõuete-täitmine)

## 1. Ülevaade

| Osa | Kus | Ülesanne |
| --- | --- | --- |
| A1 – Gonsiori, läänest | **füüsiline** (LED-moodul) ja veebis | autofoor, grupp A |
| A2 – Gonsiori, idast | veebis | autofoor, grupp A (alati sama tuli mis A1), ainult otse |
| B1 – Vesivärava, põhjast | veebis | autofoor, grupp B |
| B2 – J. Vilmsi, lõunast | veebis | autofoor, grupp B (alati sama tuli mis B1) |
| J1, J2, J3 | veebis | jalakäijate foorid nupuga |
| Veebileht `foor/` | Chrome või Edge | juht: faasid, režiimid, jalakäijad |
| Arduino `foorid/foorid.ino` | Arduino Uno | täitja: süütab füüsilise foori A1 tuled |

**Failid**

- `foorid/foorid.ino` – Arduino kood
- `foor/index.html`, `foor/style.css`, `foor/script.js` – veebileht
- `ristmik.png` / `ristmik.svg` – ristmiku skeem
- `docs/elektriskeem.png` / `.svg` – elektriskeem
- `docs/karp_loikeplaan.png` / `.svg` – foorikarbi lõikeplaan

## 2. Ristmik ja liiklussuunad

![Ristmiku skeem](ristmik.png)

**Grupid.** A1 ja A2 on Gonsiori kaks suunda ning neil on alati sama tuli (grupp A). B1 (Vesivärava põhjast) ja B2 (J. Vilmsi lõunast) on ristuva tänava kaks suunda ning neil on samuti alati sama tuli (grupp B). Grupid A ja B ei ole kunagi korraga rohelised, ja Arduino keeldub sellist käsku täitmast.

**Liiklus on parempoolne.** A1, B1 ja B2 tohivad sõita otse ja paremale. A2 (Gonsiori idast) tohib sõita ainult otse, sest parempööre Vesivärava tänavale on keelatud.

**Jalakäijad** saavad rohelise koos selle autogrupiga, mille teed nad ei ületa:

| Foor | Ülekäik | Roheline koos |
| --- | --- | --- |
| J1 | üle Vesivärava, põhja pool | A |
| J2 | üle Gonsiori, lääne pool | B |
| J3 | üle J. Vilmsi, lõuna pool | A |

Parempöörajad sõidavad üle samal ajal rohelise saanud ülekäigu ja peavad jalakäijale teed andma, nagu päris ristmikel. Ülekäikude kõrval on rattaülesõidud, nii et ratturid kasutavad samu foore mis jalakäijad.

**Kontroll Street View järgi (juuli 2024):** Gonsiori idapoolse suuna fooril on märk „parempööre keelatud”, Vesivärava suunal on märk „Anna teed” (öösel kollase vilkuri ajal on Gonsiori peatee), lõunast tuleb ristmikule J. Vilmsi tänav.

**Gonsiori sõidurajad.** Kesklinna suunas (läände, A2) on 2 rada ja Lasnamäe suunas (itta, A1) 1 rada. Muutsuunaline liiklus lõpetati 2026. aasta juunis ([ERR](https://www.err.ee/1610057992/tallinnas-muutub-liikluskorraldus-mitmel-olulisel-teeloigul), [Postimees](https://www.postimees.ee/8494555/fotod-tallinn-lopetas-gonsiori-tanaval-kehtinud-muutsuunaliikluse)).

## 3. Režiimid ja ajastus

Režiim valitakse automaatselt arvuti kella järgi. Esitluse jaoks saab režiimi valida ka käsitsi veebilehe nuppudega.

**Veebist juhitav:**
- **Fooritsükli kestus:** väljad „A roheline” ja „B roheline” (15–120 s) ja nupp **Rakenda** muudavad praeguse režiimi aegu. Kui praegu põleb roheline, kehtib uus aeg kohe, aga üle minevat jalakäijat ei lõigata ära. Tsükkel = A + B + 2 × 3 s.
- **Vilkuv kollane:** nupp **Öö**.
- **Jalakäija ainult nupuga:** nupp **Hommik**. Selles režiimis saab jalakäija rohelise ainult siis, kui veebis vajutatakse tema nuppu.

| Režiim | Kellaaeg | A roheline | B roheline | Jalakäijad | Tsükkel |
| --- | --- | --- | --- | --- | --- |
| Hommik | 06–10 | 40 s | 15 s | ainult nupuga | 61 s |
| Päev | 10–16 | 25 s | 20 s | igas tsüklis | 51 s |
| Õhtu | 16–23 | 30 s | 25 s | igas tsüklis | 61 s |
| Öö | 23–06 | kollane vilgub | kollane vilgub | kustus | – |

**Põhjendused**

- **Hommik:** palju autosid sõidab Gonsiori kaudu kesklinna ja jalakäijaid on vähe.
- **Päev ja õhtu:** autosid on mõlemas suunas ning Selveri juures on palju jalakäijaid.
- **Öö:** liiklust on vähe ja pole mõtet autosid punase taga hoida. Kollase vilkuri ajal kehtivad liiklusmärgid.

### Faasid

Üleminekud on samaaegsed: kui üks grupp läheb kollaseks, läheb teine samal ajal punaseks + kollaseks, ja 3 sekundi pärast vahetuvad punane ja roheline samal hetkel.

```mermaid
stateDiagram-v2
    direction LR
    AG: A roheline, B punane<br>J1, J3 roheline
    AB: A kollane<br>B punane + kollane (3 s)
    BG: B roheline, A punane<br>J2 roheline
    BA: B kollane<br>A punane + kollane (3 s)
    AG --> AB
    AB --> BG
    BG --> BA
    BA --> AG
```

### Jalakäija foor ja nupp

Jalakäija foor töötab nagu autode foor: punane + kollane (2 s, koos autode üleminekuga) → roheline (7 s) → vilkuv roheline (4 s) → kollane (3 s) → punane. Jalakäijad saavad rohelise samal hetkel oma autogrupiga.

1. Kui jalakäijaga paralleelsed autod on parajasti rohelised ja aega on jäänud vähemalt 17 s, alustab jalakäija foor kohe.
2. Muidu süttib „OOTA” ja teise grupi autode roheline lüheneb: hommikul mitte alla 20 s, päeval ja õhtul mitte alla 12 s.
3. Lühendamine ei lõika kunagi ära jalakäijat, kes on parasjagu üle minemas.
4. Öörežiimis nupp ei tööta.

## 4. Elektriskeem

![Elektriskeem](docs/elektriskeem.png)

Füüsiline foor A1 on valmis fooriLED-moodul (56 × 21 × 11 mm, kolm 5 mm LED-i, ühine katood). See on Arduino Unoga ühendatud läbi leivalaua: mooduli juhtmed lähevad leivalaua ridadesse 12, 13 ja 14 ning sealt Arduino pinnidesse 9, 8 ja 7. Voolu piiravad takistid on mooduli plaadil. Toide tuleb arvutist USB kaudu.

| Mooduli pinn | Leivalaud | Arduino | Juhtmed |
| --- | --- | --- | --- |
| R (punane) | rida 12 (a12 → e12) | pin 9 | emas-isas + isas-isas |
| Y (kollane) | rida 13 (a13 → e13) | pin 8 | emas-isas + isas-isas |
| G (roheline) | rida 14 (a14 → e14) | pin 7 | emas-isas + isas-isas |
| GND | sinine (−) rada | GND | emas-isas + isas-isas |

Mooduli pinnide järjekord plaadil on G, Y, R, GND.

## 5. Andmete liikumise skeem

Iseseisvalt toimivaid üksusi on kaks.
- **Veebileht** on juht: see arvutab faasid, režiimi ja jalakäijate fooride oleku. Simulatsioon töötab ka ilma Arduinota.
- **Arduino** on täitja: see süütab foori A1 tuled vastavalt käskudele. Kui käske ei tule, läheb see ise ohutusse olekusse (vilkuv kollane).

```mermaid
flowchart LR
    K[Arvuti kell] --> W
    U[Kasutaja<br>nupud ja režiim] --> W
    W[Veebileht<br>script.js<br>juht] -->|JSON-rida USB kaudu<br>Web Serial, 9600 baud| A[Arduino Uno<br>foorid.ino<br>täitja]
    A -->|kinnitus, hoiatus, viga| W
    A -->|pinnid 9, 8, 7| L[LED-moodul A1]
    W --> E[Ekraan<br>A1, A2, B1, B2, J1–J3]
```

Arduinole saadetakse gruppide A ja B olek. Arduino süütab ainult grupi A tuled (moodul A1). Grupi B olekut kasutab see ainult ohutuskontrolliks: A ja B ei tohi olla korraga rohelised. Jalakäijate foorid ja nupud on ainult veebis.

### Paketid

Iga pakett on üks JSON-rida, mis lõpeb reavahetusega `\n`. Olekud on `R` (punane), `Y` (kollane), `G` (roheline), `RY` (punane + kollane) ja `OFF` (kustus).

| Suund | Millal | Pakett |
| --- | --- | --- |
| Arduino → veeb | Arduino käivitub | `{"ready":1,"v":"2026-12-18"}` |
| veeb → Arduino | iga faasivahetuse ajal | `{"A":"G","B":"R"}` |
| veeb → Arduino | iga 2 s, märguanne „veeb töötab” | sama olek uuesti, nt `{"A":"G","B":"R"}` |
| Arduino → veeb | kui olek muutus | `{"ack":"A:G,B:R"}` |
| veeb → Arduino | öörežiimis iga sekund | `{"A":"Y","B":"Y"}` ja `{"A":"OFF","B":"OFF"}` vaheldumisi |
| Arduino → veeb | 5 s jooksul pole pakette tulnud | `{"warn":"timeout"}`, Arduino läheb vilkuvale kollasele |
| Arduino → veeb | ohtlik käsk | `{"err":"A ja B ei tohi korraga rohelised olla"}` |

### Näide: üks tsükkel hommikurežiimis

```mermaid
sequenceDiagram
    participant V as Veebileht
    participant A as Arduino
    A->>V: {"ready":1,"v":"2026-12-18"}
    V->>A: {"A":"RY","B":"Y"}
    A->>V: {"ack":"A:RY,B:Y"}
    V->>A: {"A":"G","B":"R"}
    A->>V: {"ack":"A:G,B:R"}
    loop iga 2 s
        V->>A: {"A":"G","B":"R"}
    end
    Note over V: J2 nupp → OOTA, A roheline lüheneb (mitte alla 20 s)
    V->>A: {"A":"Y","B":"RY"}
    A->>V: {"ack":"A:Y,B:RY"}
    V->>A: {"A":"R","B":"G"}
    A->>V: {"ack":"A:R,B:G"}
    Note over V: J2: roheline 7 s, vilkuv 4 s, kollane 3 s
```

Veebilehe logi näitab kõiki pakette: `→` on veebist Arduinole, `←` Arduinost veebi ja `●` sündmus veebis.

## 6. Füüsiline foor: karp

Füüsiline foor A1 on fooriLED-moodul papist karbis. Kursuse nõue on, et foor peab kannatama 30 cm kukkumist.

![Karbi lõikeplaan](docs/karp_loikeplaan.png)

**Materjal:** 3 mm paks papp, PVA-liim ja teip.

| Detail | Suurus | Kogus |
| --- | --- | --- |
| Esikülg, 3 auku Ø 5 mm (8, 20 ja 32 mm ülevalt, keskel) | 29 × 65 mm | 1 |
| Tagakülg | 29 × 65 mm | 1 |
| Küljed (esi- ja tagakülje vahel) | 13 × 65 mm | 2 |
| Kaas | 29 × 19 mm | 1 |
| Põhi, juhtmete auk 12 × 8 mm keskel | 29 × 19 mm | 1 |

Karp on seest 23 × 13 mm, nii et moodul (21 × 11 mm) mahub sisse. LED-ide augud on märgitud mooduli järgi.

**Põrutuskindlus**

- Tükid on liimitud PVA-liimiga ja kõik servad on kogu pikkuses teibiga kinnitatud.
- Moodul on karbi sees teibiga esikülje taha kinnitatud, LED-id on aukudes.
- Juhtmed on karbi sees teibiga seina külge kinnitatud, nii et tõmme ei lähe mooduli pinnidele.

**Kukkumiskatse:** [täida: kuupäev], foor kukutati 30 cm kõrguselt [täida: mitu korda] ja see töötas edasi.

## 7. Installijuhend

Kõik failid on GitHubis: [coolysn/Arduino_Foor](https://github.com/coolysn/Arduino_Foor).

**Riistvara**

| Komponent | Kogus |
| --- | --- |
| Arduino Uno ja USB-kaabel (andmekaabel, mitte ainult laadimiseks) | 1 |
| FooriLED-moodul (R, Y, G, GND, takistid plaadil) | 1 |
| Väike leivalaud | 1 |
| Dupont-juhe emas-isas (moodul → leivalaud) | 4 |
| Dupont-juhe isas-isas (leivalaud → Arduino) | 4 |
| Foorikarp | 1 |

**Tarkvara**

- [Arduino IDE](https://www.arduino.cc/en/software)
- Chrome või Edge, sest Web Serial töötab ainult nendes brauserites
- Kui arvuti Arduinot ei leia: CH340 USB-draiver (AZ-Delivery UNO kasutab CH340 kiipi)

**Sammud**

1. Laadi repo alla: `git clone https://github.com/coolysn/Arduino_Foor.git` või GitHubist ZIP-failina.
2. Ühenda moodul elektriskeemi järgi (leivalaua read 12, 13, 14 → Arduino pinnid 9, 8, 7 ja GND). Tee seda siis, kui USB-kaabel on lahti.
3. Ühenda Arduino USB-kaabliga arvutisse.
4. Ava Arduino IDE-s `foorid/foorid.ino`. Vali **Tools → Board → Arduino Uno** ja **Tools → Port** alt Arduino port.
5. Vajuta **Upload** ja oota teadet **Done uploading**. Foor hakkab kollaselt vilkuma, sest veebileht pole veel ühendatud.
6. Sulge Arduino IDE **Serial Monitor**, muidu on port hõivatud.
7. Ava Chrome'is `foor/index.html`.
8. Vajuta **Ühenda Arduino** ja vali sama port.
9. Kontrolli logist, et seal on rida `← {"ready":1,"v":"2026-12-18"}` ja et füüsiline foor vahetub koos ekraanil oleva fooriga A1.

**Kui midagi ei tööta**

| Probleem | Lahendus |
| --- | --- |
| Upload: `Access is denied` | Port on hõivatud. Sulge veebileht ja Serial Monitor, proovi uuesti. |
| Upload: `cannot find the file specified` | Valitud porti pole. Vali **Tools → Port** alt õige port või ühenda USB uuesti. |
| **Tools → Port** on tühi | Proovi teist USB-kaablit või pesa, paigalda CH340 draiver. |
| Foor vilgub kollaselt, kuigi veebileht töötab | Arduino ei saa pakette. Vajuta uuesti **Ühenda Arduino**. |
| Logis on vale versioon või versiooni pole | Plaadil on vana kood. Laadi `foorid/foorid.ino` uuesti üles. |
| Mõni tuli ei põle või põleb vale värv | Kontrolli juhtmeid elektriskeemi tabeli järgi, eriti mooduli pinnide järjekorda (G, Y, R, GND). |
| Ükski tuli ei põle | GND-juhe puudub või ei ole sinisel rajal. |
| Vale režiim | Vali režiim käsitsi või kontrolli arvuti kella ja ajavööndit. |

## 8. Video kava

Video kestab 2–3 minutit: kõigepealt üldvaade, siis üksikud detailid. Ekraan ja füüsiline foor A1 on korraga kaadris.

1. **Üldvaade (20 s):** ekraan ja füüsiline foor vahetuvad koos. A1 on kaardil sinise raamiga märgitud kui füüsiline.
2. **Ristmik (15 s):** ristmiku skeem ja see, milline foor millist suunda juhib.
3. **Üleminek (15 s):** A läheb kollaseks samal ajal, kui B läheb punane + kollaseks, ja siis samal hetkel A punaseks ning B roheliseks.
4. **Hommik (20 s):** A saab pika rohelise, jalakäijad saavad rohelise ainult nupuga.
5. **Jalakäija nupp (25 s):** J2 vajutus, „OOTA”, A roheline lüheneb, J2 punane + kollane, roheline, vilkuv roheline, kollane.
6. **Õhtu (15 s):** A ja B rohelised on peaaegu võrdsed ja jalakäijad saavad rohelise igas tsüklis.
7. **Öö (15 s):** ekraanil ja füüsilisel fooril vilgub kollane samas rütmis, jalakäijate foorid on kustus.
8. **Ohutus (15 s):** USB lahti ühendamisel läheb Arduino 5 s pärast ise kollasele vilkurile.
9. **Andmed (15 s):** veebilehe logi, paketid `→` ja kinnitused `←`.
10. **Füüsiline foor (20 s):** karp lähedalt, juhtmed ja 30 cm kukkumiskatse.

## 9. Kursuse nõuete täitmine

| Nõue | Kuidas täidetud |
| --- | --- |
| Reaalse ristmiku simulatsioon | Gonsiori – Vesivärava ristmik, 4 autofoori ja 3 jalakäijate foori, liikluskorraldus kontrollitud Street View ja uudiste järgi |
| Vähemalt üks füüsiline foor osaleja kohta | A1 (fooriLED-moodul, Arduino) |
| Vähemalt üks ekraanil töötav foor | kõik 7 foori veebilehel |
| Kaubandusliku välimusega ja põrutuskindel komponent | A1 papist karbis, 30 cm kukkumiskatse |
| Hommikune, õhtune ja öörežiim | hommik, päev, õhtu ja öö |
| Tsükli kestus, vilkuv kollane ja nupurežiim veebist | väljad A/B roheline + Rakenda, nupp Öö, nupp Hommik (jaotis 3) |
| Elektriskeem | jaotis 4 |
| Andmete liikumise skeem koos pakettidega | jaotis 5 |
| Installijuhend | jaotis 7 |
| Video | jaotis 8 |
