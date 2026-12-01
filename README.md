# Arduino_Foor
Internet of Things final project - Traffic simulation.

![Ristmik](ristmik.png)

FAILID
- foorid/foorid.ino – Arduino kood (laadi Arduino IDE-ga plaadile)
- foor/index.html, foor/style.css, foor/script.js – veebileht (ava Chrome'is)
- ristmik.png / ristmik.svg – ristmiku skeem fooride nimedega
- DOKUMENTATSIOON.md – täielik dokumentatsioon (elektriskeem, andmete liikumine, installijuhend, video kava)
- docs/ – elektriskeemi ja karbi lõikeplaani pildid

ARDUINO ÜHENDUSED (fooriLED-moodulid, leivalaua kaudu)
- Moodul A (grupp A, näitab A1 ja A2): R → a12 → e12 → pin 9, Y → a13 → e13 → pin 8, G → a14 → e14 → pin 7
- Moodul B (grupp B, B1 Vesivärava põhjast):      R → a3 → e3 → pin 10,  Y → a4 → e4 → pin 11,   G → a5 → e5 → pin 12
- Mõlema mooduli GND → leivalaua sinine (−) rada → Arduino GND
- Pinnid 2, 3, 4 (A2) on varuks, füüsilist moodulit pole
- Kontroll: pärast üleslaadimist ja ühendamist peab veebi logis olema ← {"ready":1,"v":"2026-11-23"}

LIIKLUSKORRALDUS (kontrollitud Street View järgi, juuli 2024)
- Gonsiori idast (A2): parempööre Vesivärava tänavale on keelatud, lubatud ainult otse
- Vesivärava (B1, põhjast) suunal on märk "Anna teed": öösel kollase vilkuri ajal on Gonsiori peatee
- Lõunast tuleb ristmikule J. Vilmsi tänav (B2, ainult veebis, sama tuli mis B1)
- Ülekäikude kõrval on rattaülesõidud, ratturid kasutavad jalakäijate foore

GONSIORI SÕIDURAJAD
- Kesklinna suunas (läände, A2) 2 rada, Lasnamäe suunas (itta, A1) 1 rada
- Muutsuunaline liiklus lõpetati 2026. aasta juunis, radade jaotus on püsiv

JALAKÄIJAD (veebis)
- J1: üle Vesivärava (põhjas), roheline koos A-ga
- J2: üle Gonsiori (läänes), roheline koos B-ga
- J3: üle J. Vilmsi (lõunas), roheline koos A-ga

AJASTUS JA REŽIIMID

ÜLDREEGLID (kõigis režiimides)
- Kollane: 3 s
- Punane + kollane: 2 s
- Kõik punased (turvaaeg faaside vahel): 2 s
- Jalakäija roheline: vähemalt 7 s
- Jalakäija vilkuv roheline: 4 s (enne punast)

HOMMIKUREŽIIM (kell 06:00–10:00)
Põhjendus: palju autosid sõidab Gonsiori kaudu kesklinna, jalakäijaid vähe.
- A roheline: 40 s
- B roheline: 15 s
- Jalakäijad: ainult nupuvajutusel (veebis), nupp lühendab teise grupi rohelist kuni 20 s-ni
- Tsükkel kokku umbes 70 s

PÄEVAREŽIIM (kell 10:00–16:00)
- A roheline: 25 s, B roheline: 20 s, jalakäijad igas tsüklis

ÕHTUREŽIIM (kell 16:00–23:00)
Põhjendus: autod sõidavad mõlemas suunas, Selveri juures palju jalakäijaid.
- A roheline: 30 s
- B roheline: 25 s
- Jalakäijad: roheline igas tsüklis automaatselt, nupp lühendab ooteaega
- Tsükkel kokku umbes 75 s

ÖÖREŽIIM (kell 23:00–06:00)
Põhjendus: liiklust on vähe, pole mõtet autosid punase taga hoida.
- A ja B: kollane vilgub (1 s põleb, 1 s kustus)
- Jalakäijate foorid: kustus
- Nupp ei tööta

VEEBINUPU LOOGIKA
1. Kasutaja vajutab veebis jalakäija nuppu (J1, J2 või J3).
2. Kui temaga paralleelsed autod on just praegu rohelised ja aega jätkub (vähemalt 12 s),
   läheb jalakäija kohe roheliseks.
3. Muidu süttib "OOTA" ja teise grupi autode roheline lüheneb
   (hommikul mitte alla 20 s, päeval ja õhtul mitte alla 12 s).
4. Jalakäija foor läheb roheliseks (7 s), siis vilgub (4 s), siis punane. "OOTA" kustub.
- Lühendamine ei lõika kunagi ära jalakäijat, kes on parasjagu üle minemas.
- Hommikul: ilma nupuvajutuseta jalakäija rohelist ei saa.
- Päeval ja õhtul: jalakäija saab rohelise igas tsüklis automaatselt.

REŽIIMI VALIK
- Automaatne: veebileht vaatab arvuti kellaaega.
- Käsitsi: veebis nupud "Hommik / Õhtu / Öö" esitluse jaoks
  (et ei peaks ootama õiget kellaaega).

ANDMETE LIIKUMINE
- Veebileht = juht: otsustab faasid, režiimi ja jalakäijad.
- Arduino = täitja: süütab füüsiliste fooride tuled.
- Veeb → Arduino: {"A":"G","B":"R"}      (iga faasivahetuse ajal)
- Arduino → veeb:  {"ack":"A:G,B:R"}      (kinnitus)
- Režiimi vahetus: {"mode":"night"}       (Arduino hakkab ise kollast vilgutama)