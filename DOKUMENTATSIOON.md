# Gonsiori – Vesivärava ristmiku foorid

Asjade interneti kursuse lõputöö: liiklussüsteemi simulatsioon. Autor: Sophia Nikolajevski.

Projekt simuleerib Tallinnas Gonsiori ja Vesivärava tänava ristmikku Torupilli Selveri juures. Kaks autofoori (A1 ja B1) on füüsilised: need on LED-moodulid papist karpides ja neid juhib Arduino. Ülejäänud foorid on veebilehel: teine Gonsiori autofoor, ja kolm jalakäijate foori koos nupuga. Veebileht otsustab, mis tuli kuskil põleb, ja saadab füüsilistele fooridele käsud USB kaudu.

## Sisukord

1. [Ülevaade](#1-ülevaade)
2. [Ristmik ja liiklussuunad](#2-ristmik-ja-liiklussuunad)
3. [Režiimid ja ajastus](#3-režiimid-ja-ajastus)
4. [Elektriskeem](#4-elektriskeem)
5. [Andmete liikumise skeem](#5-andmete-liikumise-skeem)
6. [Füüsiline foor: karp ja alus](#6-füüsiline-foor-karp-ja-alus)
7. [Installijuhend](#7-installijuhend)
8. [Video kava](#8-video-kava)
9. [Kursuse nõuete täitmine](#9-kursuse-nõuete-täitmine)

## 1. Ülevaade

| Osa | Kus | Ülesanne |
| --- | --- | --- |
| A1 – Gonsiori, läänest | füüsiline (moodul A) | autofoor, grupp A |
| A2 – Gonsiori, idast | veebis | autofoor, grupp A (alati sama tuli mis A1), ainult otse |
| B1 – Vesivärava, põhjast | füüsiline (moodul B) | autofoor, grupp B |
| B2 – J. Vilmsi, lõunast | veebis | autofoor, grupp B (alati sama tuli mis B1) |
| J1, J2, J3 | veebis | jalakäijate foorid nupuga |
| Veebileht `foor/` | Chrome või Edge | juht: faasid, režiimid, jalakäijad |
| Arduino `foorid/foorid.ino` | Arduino Uno | täitja: süütab füüsiliste fooride tuled |

**Failid**

- `foorid/foorid.ino` – Arduino kood
- `foor/index.html`, `foor/style.css`, `foor/script.js` – veebileht
- `ristmik.png` / `ristmik.svg` – ristmiku skeem
- `docs/` – elektriskeem ja karbi lõikeplaan

## 2. Ristmik ja liiklussuunad

![Ristmiku skeem](ristmik.png)

**Grupid.** A1 ja A2 on Gonsiori kaks suunda ning neil on alati sama tuli (grupp A). B1 (Vesivärava põhjast) ja B2 (J. Vilmsi lõunast) on ristuva tänava kaks suunda ning neil on samuti alati sama tuli (grupp B). Grupid A ja B ei ole kunagi korraga rohelised, ja Arduino keeldub sellist käsku täitmast.

**Liiklus on parempoolne.** A1, B1 ja B2 tohivad sõita otse ja paremale. A2 (Gonsiori idast) tohib sõita ainult otse, sest parempööre Vesivärava tänavale on keelatud. Foor asub alati oma sõidusuuna paremal pool enne ristmikku.

**Jalakäijad** saavad rohelise koos selle autogrupiga, mille teed nad ei ületa:

| Foor | Ülekäik | Roheline koos |
| --- | --- | --- |
| J1 | üle Vesivärava, põhja pool | A |
| J2 | üle Gonsiori, lääne pool | B |
| J3 | üle J. Vilmsi, lõuna pool | A |

Parempöörajad sõidavad üle samal ajal rohelise saanud ülekäigu (A1 üle J3, B1 üle J2) ja peavad jalakäijale teed andma, nagu päris ristmikel. Ülekäikude kõrval on rattaülesõidud, nii et ratturid kasutavad samu foore mis jalakäijad.

### Kontroll Street View järgi (juuli 2024)

| Mida pildil näha on | Mis projektis muutus |
| --- | --- |
| Gonsiori idapoolse suuna fooril on märk „parempööre keelatud” | A2 sõidab ainult otse: parempöörde nool on kaardilt eemaldatud ja A2 juurde on lisatud märk |
| Vesivärava suunal on foori kõrval märk „Anna teed” | Öörežiimis, kui vilgub kollane, on Gonsiori peatee ja Vesivärava (B1) annab teed |
| Vesivärava tuleb ristmikule põhjast, lõunast tuleb J. Vilmsi tänav | B1 on Vesivärava põhjast (füüsiline), lisatud B2 J. Vilmsi lõunast (veebis) |
| Ülekäikude kõrval on punased rattaülesõidud | Ratturid kasutavad jalakäijate foore J1–J3 |
| Gonsioril ei ole muutsuunalise raja foore | Muutsuunalist rada mudelis ei ole (vt allpool) |

**Gonsiori sõidurajad.** Gonsioril on kolm sõidurada: kaks kesklinna suunas (läände, A2) ja üks Lasnamäe suunas (itta, A1). Varem oli keskmine rada muutsuunaline: hommikul oli see kesklinna suunas ja õhtul Lasnamäe suunas. Muutsuunaline liiklus lõpetati 2026. aasta juunis, nüüd on radade jaotus püsiv ja varasem märgistus on eemaldatud ([ERR](https://www.err.ee/1610057992/tallinnas-muutub-liikluskorraldus-mitmel-olulisel-teeloigul), [Postimees](https://www.postimees.ee/8494555/fotod-tallinn-lopetas-gonsiori-tanaval-kehtinud-muutsuunaliikluse)). Simulatsioon näitab praegust olukorda.

Kahe raja tõttu mahub kesklinna suunas ühe rohelise ajal läbi rohkem autosid. See on üks põhjus, miks hommikurežiimis on Gonsiori roheline pikk (40 s).

## 3. Režiimid ja ajastus

Režiim valitakse automaatselt arvuti kella järgi. Esitluse jaoks saab režiimi valida ka käsitsi veebilehe nuppudega.

| Režiim | Kellaaeg | A roheline | B roheline | Jalakäijad | Tsükkel |
| --- | --- | --- | --- | --- | --- |
| Hommik | 06–10 | 40 s | 15 s | ainult nupuga | 69 s |
| Päev | 10–16 | 25 s | 20 s | igas tsüklis | 59 s |
| Õhtu | 16–23 | 30 s | 25 s | igas tsüklis | 69 s |
| Öö | 23–06 | kollane vilgub | kollane vilgub | kustus | – |

**Põhjendused**

- **Hommik:** palju autosid sõidab Gonsiori kaudu kesklinna ja jalakäijaid on vähe.
- **Päev ja õhtu:** autosid on mõlemas suunas ning Selveri juures on palju jalakäijaid.
- **Öö:** liiklust on vähe ja pole mõtet autosid punase taga hoida. Kollase vilkuri ajal kehtivad liiklusmärgid: Vesivärava suunal on „Anna teed”, nii et Gonsiori on peatee.

**Kõigis režiimides kehtib:** kollane 3 s, punane + kollane 2 s, kõik punased faaside vahel 2 s, jalakäija roheline 7 s ja vilkuv roheline 4 s.

### Faasid

```mermaid
stateDiagram-v2
    direction LR
    AG: A roheline<br>J1, J3 roheline
    AY: A kollane
    R1: kõik punased
    BRY: B punane + kollane
    BG: B roheline<br>J2 roheline
    BY: B kollane
    R2: kõik punased
    ARY: A punane + kollane
    AG --> AY
    AY --> R1
    R1 --> BRY
    BRY --> BG
    BG --> BY
    BY --> R2
    R2 --> ARY
    ARY --> AG
```

### Jalakäija nupp

1. Kui jalakäijaga paralleelsed autod on parajasti rohelised ja aega on jäänud vähemalt 12 s, läheb jalakäija foor kohe roheliseks.
2. Muidu süttib „OOTA” ja teise grupi autode roheline lüheneb. Hommikul ei lähe roheline alla 20 s, päeval ja õhtul mitte alla 12 s.
3. Jalakäija foor näitab 7 s rohelist, siis 4 s vilkuvat rohelist ja seejärel punast.

Rohelist ei lühendata kunagi nii palju, et parajasti üle minev jalakäija jääks teele.

## 4. Elektriskeem

![Elektriskeem](docs/elektriskeem.png)

Mõlemad LED-moodulid on Arduinoga ühendatud läbi leivaplaadi. Voolu piiravad takistid on mooduli plaadil, seega eraldi takisteid vaja ei ole. Toide tuleb arvutist USB kaudu.

| Moodul | Mooduli pinn | Leivaplaat | Arduino |
| --- | --- | --- | --- |
| A (A1) | R | a12 → e12 | pin 9 |
| A (A1) | Y | a13 → e13 | pin 8 |
| A (A1) | G | a14 → e14 | pin 7 |
| B (B1, Vesivärava) | R | a3 → e3 | pin 10 |
| B (B1, Vesivärava) | Y | a4 → e4 | pin 11 |
| B (B1, Vesivärava) | G | a5 → e5 | pin 12 |
| A ja B | GND | sinine (−) rada | GND |

Pinnid 2, 3 ja 4 on varuks foori A2 jaoks, mis on praegu ainult veebis. Pinnid 5 ja 6 hoitakse LOW-olekus (need jäid vanast kodutööst).

## 5. Andmete liikumise skeem

Iseseisvalt toimivaid üksusi on kaks.
- **Veebileht** on juht: see arvutab faasid, režiimi, ja jalakäijate fooride oleku. Simulatsioon töötab ka ilma Arduinota.
- **Arduino** on täitja: see süütab tuled vastavalt käskudele. Kui käske ei tule, läheb see ise ohutusse olekusse (vilkuv kollane).

```mermaid
flowchart LR
    K[Arvuti kell] --> W
    U[Kasutaja<br>nupud ja režiim] --> W
    W[Veebileht<br>script.js<br>juht] -->|JSON-rida USB kaudu<br>Web Serial, 9600 baud| A[Arduino Uno<br>foorid.ino<br>täitja]
    A -->|kinnitus, hoiatus, viga| W
    A -->|pinnid 7–12| L[LED-moodulid<br>A ja B]
    W --> E[Ekraan<br>A1, A2, B1, B2, J1–J3]
```

**Mis jääb veebi sisse:** jalakäijate foorid, nupud ja A2 arvutatakse ainult veebis. Arduinole saadetakse ainult gruppide A ja B olek.

### Paketid

Iga pakett on üks JSON-rida, mis lõpeb reavahetusega `\n`.

| Suund | Millal | Pakett |
| --- | --- | --- |
| Arduino → veeb | Arduino käivitub | `{"ready":1,"v":"2026-11-23"}` |
| veeb → Arduino | iga faasivahetuse ajal | `{"A":"G","B":"R"}` |
| veeb → Arduino | iga 2 s, märguanne „veeb töötab” | sama olek uuesti, nt `{"A":"G","B":"R"}` |
| Arduino → veeb | kui olek muutus | `{"ack":"A:G,B:R"}` |
| veeb → Arduino | öörežiimis iga sekund | `{"A":"Y","B":"Y"}` ja `{"A":"OFF","B":"OFF"}` vaheldumisi |
| Arduino → veeb | 5 s jooksul pole pakette tulnud | `{"warn":"timeout"}`, Arduino läheb vilkuvale kollasele |
| Arduino → veeb | vigane või ohtlik käsk | `{"err":"A ja B ei tohi korraga rohelised olla"}` |

Olekud on `R` (punane), `Y` (kollane), `G` (roheline), `RY` (punane + kollane) ja `OFF` (kustus).

### Näide: üks tsükkel hommikurežiimis

```mermaid
sequenceDiagram
    participant V as Veebileht
    participant A as Arduino
    A->>V: {"ready":1,"v":"2026-11-23"}
    V->>A: {"A":"RY","B":"R"}
    A->>V: {"ack":"A:RY,B:R"}
    V->>A: {"A":"G","B":"R"}
    A->>V: {"ack":"A:G,B:R"}
    loop iga 2 s
        V->>A: {"A":"G","B":"R"}
    end
    Note over V: J2 nuppu vajutatakse, A roheline lüheneb
    V->>A: {"A":"Y","B":"R"}
    A->>V: {"ack":"A:Y,B:R"}
    V->>A: {"A":"R","B":"R"}
    V->>A: {"A":"R","B":"RY"}
    V->>A: {"A":"R","B":"G"}
    A->>V: {"ack":"A:R,B:G"}
    Note over V: J2 roheline 7 s, vilkuv 4 s
```

Veebilehe logi näitab kõiki pakette: `→` on veebist Arduinole, `←` Arduinost veebi ja `●` sündmus veebis.

## 6. Füüsiline foor: karp ja alus

Iga füüsiline foor on valmis LED-moodul (56 × 21 × 11 mm, kolm 5 mm LED-i), mis on papist karbis. Kursuse nõue on, et foor peab kannatama 30 cm kukkumist.

![Karbi lõikeplaan](docs/karp_loikeplaan.png)

**Materjal:** 3 mm lainepapp, kuumliim ja must isoleerteip. Varjukad on lõigatud joogikõrrest.

| Detail (ühe karbi kohta) | Suurus | Kogus |
| --- | --- | --- |
| Külgede riba | 26 × 222 mm, murdejooned 78, 106, 184, 212 mm | 1 |
| Esipaneel (2 kihti), augud Ø 6 mm | 31 × 81 mm | 2 |
| Tagakaas | 31 × 81 mm | 1 |
| Varjuk (joogikõrs pikuti pooleks) | 8–10 mm | 3 |

Karp on seest 75 × 25 × 26 mm ja väljast umbes 81 × 31 × 35 mm. Mooduli alla jääb 15 mm ruumi Dupont-otstele. Juhtmed lähevad välja põhja augu (Ø 10 mm) kaudu ja edasi posti seest.

**Põrutuskindlus**

- Moodul on kinnitatud vahtteibi ja kuumliimiga.
- Dupont-otsad on kuumliimiga pinnide külge kinnitatud.
- Kaabel on karbi sees kinnitusrihmaga kinni, nii et tõmme ei lähe pinnidele.
- Karp on mähitud isoleerteibiga, mis teeb papi tugevamaks.

**Alus:** 80 × 80 × 15 mm õõnes papist karp, mille sees on 50–100 g raskust. Post on papist toru (Ø 15 mm), mille sees käivad juhtmed. Posti jalami ümber on neli kolmnurkset tuge.

**Kukkumiskatse:** [täida: kuupäev], foor kukutati 30 cm kõrguselt 3 korda ja see töötas edasi.

## 7. Installijuhend

**Riistvara**

| Komponent | Kogus |
| --- | --- |
| Arduino Uno ja USB-kaabel | 1 |
| Foori LED-moodul (R, Y, G, takistid plaadil) | 2 |
| Leivaplaat | 1 |
| Dupont-juhe isane–isane (Arduino → leivaplaat) | 7 |
| Dupont-juhe isane–emane (leivaplaat → moodul) | 8 |
| Foorikarp koos alusega | 2 |

**Tarkvara**

- [Arduino IDE](https://www.arduino.cc/en/software)
- Chrome või Edge, sest Web Serial töötab ainult nendes brauserites

**Sammud**

1. Laadi repo alla: `git clone https://github.com/coolysn/Arduino_Foor.git`
2. Ühenda moodulid elektriskeemi järgi.
3. Ava Arduino IDE-s `foorid/foorid.ino`. Vali **Tools → Board → Arduino Uno** ja õige port, seejärel vajuta **Upload**. Pärast üleslaadimist vilguvad mõlemad foorid kollaselt, sest veebileht pole veel ühendatud.
4. Sulge Arduino IDE **Serial Monitor**. Muidu on port hõivatud ja veebileht ei saa sellega ühendust.
5. Ava Chrome'is `foor/index.html`.
6. Vajuta **Ühenda Arduino** ja vali Arduino port.
7. Kontrolli logist, et seal on rida `← {"ready":1,"v":"2026-11-23"}` ja et füüsilised foorid vahetuvad koos ekraaniga.

**Kui midagi ei tööta**

| Probleem | Lahendus |
| --- | --- |
| Ühendamine ebaõnnestub | Sulge Serial Monitor ja teised vahelehed, mis porti kasutavad. |
| Foorid vilguvad kollaselt, kuigi veeb töötab | Arduino ei saa pakette: kontrolli USB-ühendust ja vajuta uuesti **Ühenda Arduino**. |
| Logis on `{"err":...}` | Käsk lükati tagasi. Veakirjeldus on paketis. |
| Mõni tuli ei põle | Kontrolli elektriskeemi tabelist leivaplaadi rida ja seda, kas GND on siinis. |
| Vale režiim | Vali režiim käsitsi või kontrolli arvuti kella. |

## 8. Video kava

Video kestab 2–3 minutit: kõigepealt üldvaade, siis üksikud detailid.

1. **Üldvaade (20 s):** kaadris on korraga ekraan ja mõlemad füüsilised foorid, mis vahetuvad koos.
2. **Ristmik (15 s):** skeem või Street View ning see, milline foor millist suunda juhib.
3. **Hommik (25 s):** A saab pikalt rohelist, sest kesklinna suunas on palju autosid.
4. **Jalakäija nupp (25 s):** J2 vajutus, „OOTA”, A roheline lüheneb, J2 saab rohelise ja hakkab vilkuma.
5. **Õhtu (20 s):** A ja B rohelised on peaaegu võrdsed ning jalakäijad saavad rohelise igas tsüklis.
6. **Öö (10 s):** kollane vilgub ja jalakäijate foorid on kustus. Vesivärava autod annavad teed, sest seal on „Anna teed” märk.
7. **Ohutus (15 s):** USB lahti ühendamisel läheb Arduino 5 s pärast vilkuvale kollasele.
8. **Andmed (15 s):** veebilehe logis on paketid ja kinnitused.
9. **Kukkumiskatse ja karbi sisu (20 s).**

## 9. Kursuse nõuete täitmine

| Nõue | Kuidas täidetud |
| --- | --- |
| Reaalse ristmiku simulatsioon | Gonsiori – Vesivärava ristmik, liikluskorraldus kontrollitud Street View ja uudiste järgi |
| Vähemalt üks füüsiline foor osaleja kohta | 2 füüsilist foori (A1 ja B) |
| Vähemalt üks ekraanil töötav foor | A2, B2, J1–J3 |
| Kaubandusliku välimusega ja põrutuskindel komponent | karbis LED-foor posti ja raske alusega, 30 cm kukkumiskatse |
| Hommikune, õhtune ja öörežiim | hommik, päev, õhtu ja öö |
| Elektriskeem | jaotis 4 |
| Andmete liikumise skeem koos pakettidega | jaotis 5 |
| Installijuhend | jaotis 7 |
| Video | jaotis 8 |
