/*
  Gonsiori – Vesivärava ristmiku foorid (Arduino osa)

  Arduino on "täitja": kogu loogika (faasid, režiimid, jalakäijate nupud)
  on veebilehel. Veebileht saadab USB (Serial, 9600 baud) kaudu käske,
  Arduino süütab füüsiliste fooride tuled ja saadab kinnituse.

  Sõnum veebilt (üks JSON rida, lõpus \n):
    {"A":"G","B":"R"}     -> foorigruppide olek (R, Y, G, RY, OFF)
    Öörežiimis vilgutab veebileht ise: saadab kord sekundis vaheldumisi
    {"A":"Y","B":"Y"} ja {"A":"OFF","B":"OFF"}.

  Sõnumid Arduinolt:
    {"ready":1,"v":"2026-12-18"} -> Arduino käivitus + koodi versioon
    {"ack":"A:G,B:R"}           -> uus olek võeti kasutusele
    {"warn":"timeout"}          -> side katkes, ohutuse mõttes kollane vilkur
    {"err":"..."}               -> vigane / ohtlik käsk, ei täidetud

  Ühendus (fooriLED-moodul A1, takistid on moodulil juba olemas):
    R -> leivalaud rida 12 -> pin 9
    Y -> leivalaud rida 13 -> pin 8
    G -> leivalaud rida 14 -> pin 7
    GND -> leivalaua sinine (−) rada -> Arduino GND
  Grupp B on ainult veebis: Arduino loeb B olekut ainult ohutuskontrolliks.
*/

const char* VERSIOON = "2026-12-18";      // muuda, kui koodi muudad – näed veebi logist, mis kood plaadil on

const int A_R = 9, A_Y = 8, A_G = 7;      // fooriLED-moodul A1 (grupp A)

const unsigned long TIMEOUT_MS = 5000;  // kui nii kaua sõnumeid ei tule -> kollane vilkur
const unsigned long BLINK_MS = 1000;    // kollase vilkuri pool-periood

String aState = "OFF";
String bState = "OFF";
bool vilkur = true;                     // kuni veebileht pole ühendunud, vilgub kollane
unsigned long lastMsg = 0;
String inputBuf = "";

// Lülitab ühe foori tuled vastavalt olekule
void setLight(int r, int y, int g, const String &s) {
  digitalWrite(r, (s == "R" || s == "RY") ? HIGH : LOW);
  digitalWrite(y, (s == "Y" || s == "RY") ? HIGH : LOW);
  digitalWrite(g, (s == "G") ? HIGH : LOW);
}

// Võtab lihtsast JSON-ist väärtuse: {"A":"G"} -> getValue(msg, "A") == "G"
String getValue(const String &msg, const String &key) {
  String pattern = "\"" + key + "\":\"";
  int start = msg.indexOf(pattern);
  if (start < 0) return "";
  start += pattern.length();
  int end = msg.indexOf('"', start);
  if (end < 0) return "";
  return msg.substring(start, end);
}

bool validState(const String &s) {
  return s == "R" || s == "Y" || s == "G" || s == "RY" || s == "OFF";
}

void handleMessage(const String &msg) {
  lastMsg = millis();

  String a = getValue(msg, "A");
  String b = getValue(msg, "B");
  if (a.length() == 0 || b.length() == 0) return;  // tundmatu sõnum

  if (!validState(a) || !validState(b)) {
    Serial.println("{\"err\":\"tundmatu olek\"}");
    return;
  }
  // Ohutuskontroll: A ja B ei tohi kunagi korraga rohelised olla
  if (a == "G" && b == "G") {
    Serial.println("{\"err\":\"A ja B ei tohi korraga rohelised olla\"}");
    return;
  }

  bool changed = vilkur || a != aState || b != bState;
  vilkur = false;
  aState = a;
  bState = b;
  setLight(A_R, A_Y, A_G, aState);
  if (changed) {
    Serial.print("{\"ack\":\"A:");
    Serial.print(aState);
    Serial.print(",B:");
    Serial.print(bState);
    Serial.println("\"}");
  }
}

void setup() {
  pinMode(A_R, OUTPUT);
  pinMode(A_Y, OUTPUT);
  pinMode(A_G, OUTPUT);
  Serial.begin(9600);
  Serial.print("{\"ready\":1,\"v\":\"");
  Serial.print(VERSIOON);
  Serial.println("\"}");
}

void loop() {
  // Loeme sissetulevad märgid reahaaval
  while (Serial.available() > 0) {
    char c = Serial.read();
    if (c == '\n') {
      inputBuf.trim();
      if (inputBuf.length() > 0) handleMessage(inputBuf);
      inputBuf = "";
    } else if (inputBuf.length() < 100) {
      inputBuf += c;
    }
  }

  // Ohutus: kui veebileht vaikib, läheme kollasele vilkurile
  if (!vilkur && millis() - lastMsg > TIMEOUT_MS) {
    vilkur = true;
    Serial.println("{\"warn\":\"timeout\"}");
  }

  if (vilkur) {
    bool on = (millis() / BLINK_MS) % 2 == 0;
    setLight(A_R, A_Y, A_G, on ? "Y" : "OFF");
  }
}
