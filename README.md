# Arduino_Foor

Asjade interneti kursuse lõpuprojekt: Gonsiori ja Vesivärava ristmiku foorid (Tallinn, Torupilli Selveri juures). Kogu ristmik on veebilehel, foor **A1** on lisaks füüsiline: fooriLED-moodul papist karbis, mida juhib Arduino Uno.

![Ristmik](ristmik.png)

Täielik dokumentatsioon (elektriskeem, andmete liikumine, installijuhend, video kava): [DOKUMENTATSIOON.md](DOKUMENTATSIOON.md)

## Failid

| Fail | Mis see on |
| --- | --- |
| `foor/index.html`, `foor/style.css`, `foor/script.js` | veebileht: ristmik, režiimid, jalakäijate nupud, Arduino ühendus |
| `foorid/foorid.ino` | Arduino kood |
| `ristmik.png`, `ristmik.svg` | ristmiku skeem fooride nimedega |
| `docs/elektriskeem.png`, `docs/elektriskeem.svg` | elektriskeem |
| `docs/karp_loikeplaan.png`, `docs/karp_loikeplaan.svg` | foorikarbi lõikeplaan |

## Ühendus (üks fooriLED-moodul)

| Mooduli pinn | Leivalaud | Arduino |
| --- | --- | --- |
| R | rida 12 | pin 9 |
| Y | rida 13 | pin 8 |
| G | rida 14 | pin 7 |
| GND | sinine (−) rada | GND |

Takistid on mooduli plaadil. Toide tuleb arvutist USB kaudu.

## Kiire käivitamine

1. Ühenda moodul tabeli järgi.
2. Lae Arduino IDE-ga plaadile `foorid/foorid.ino`. Foor hakkab kollaselt vilkuma.
3. Sulge Arduino IDE Serial Monitor.
4. Ava Chrome'is või Edge'is `foor/index.html` ja vajuta **Ühenda Arduino**.
5. Logis peab olema `← {"ready":1,"v":"2026-12-18"}` ja foor A1 vahetub koos ekraaniga.

## Režiimid

| Režiim | Kell | A roheline | B roheline | Jalakäijad |
| --- | --- | --- | --- | --- |
| Hommik | 06–10 | 40 s | 15 s | ainult nupuga |
| Päev | 10–16 | 25 s | 20 s | igas tsüklis |
| Õhtu | 16–23 | 30 s | 25 s | igas tsüklis |
| Öö | 23–06 | kollane vilgub | kollane vilgub | kustus |

Üleminekud on samaaegsed: A kollane + B punane + kollane (3 s), siis A punane ja B roheline samal hetkel (ja vastupidi).
