#include <Adafruit_Sensor.h>
#include <DHT.h>
#include <DHT_U.h>

#define DHTPIN 2
#define DHTTYPE DHT22

DHT_Unified dht(DHTPIN, DHTTYPE);

unsigned long ultimoEnvio = 0;
const unsigned long intervalo = 60000; // 1 minuto em ms

void setup() {
  Serial.begin(9600);
  dht.begin();
}

void loop() {
  if (millis() - ultimoEnvio >= intervalo) {
    sensors_event_t tempEvent, humEvent;
    dht.temperature().getEvent(&tempEvent);
    dht.humidity().getEvent(&humEvent);

    if (!isnan(tempEvent.temperature)) {
      Serial.print("Temperatura:");
      Serial.println(tempEvent.temperature);
    }
    if (!isnan(humEvent.relative_humidity)) {
      Serial.print("Umidade:");
      Serial.println(humEvent.relative_humidity);
    }
    ultimoEnvio = millis();
  }
}