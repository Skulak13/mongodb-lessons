/**
 * =================================================================================
 * 📁 LEKCJA MONGODB: INTEGRACJA Z NODE.JS (Wersja Kursowa vs Współczesny Standard)
 * =================================================================================
 *
 * 📄 OPIS ZADANIA:
 * 1. Połącz się z MongoDB i utwórz bazę o nazwie "trainingdb".
 * 2. Dodaj kolekcję "cars".
 * 3. Zapisz do kolekcji dwa obiekty za pomocą metody insertOne().
 * 4. Zapisz kolejne dwa auta w tablicy metodą insertMany() i wyświetl ich ilość.
 *
 * =================================================================================
 * 🔬 KLUCZOWE RÓŻNICE I ANALIZA ARCHITEKTURY (Ściąga na przyszłość):
 *
 * 1. IMPORTY (ES Modules vs CommonJS):
 *    - Kurs (Starszy standard): Używa `require()`. Wymaga "type": "commonjs" w package.json.
 *    - Nowoczesny standard: Używa `import {} from`. Wymaga "type": "module" w package.json.
 *      ES Modules to oficjalny standard języka JavaScript, stosowany w React/NestJS.
 *
 * 2. DESTRUKTURYZACJA OBIEKTU:
 *    - W kursie: Rozbite na dwie linie (`const mongo = require...` a potem `mongo.MongoClient`).
 *    - Nowoczesny styl: Wyciągamy `MongoClient` bezpośrednio z paczki w jednej linijce za pomocą `{}`.
 *
 * 3. OBSŁUGA ASYNCHRONICZNOŚCI (Wersja MongoDB Driver 7.x+):
 *    - Obie wersje używają czystego async/await, co jest poprawne. Najnowsze wersje sterownika
 *      MongoDB całkowicie porzuciły stare funkcje zwrotne (callbacks) na rzecz Promises.
 *
 * 4. PARAMETR { ordered: true } w insertMany:
 *    - Jest to wartość domyślna w MongoDB. Oznacza, że jeśli zapisujesz tablicę dokumentów,
 *      baza danych przetwarza je sekwencyjnie. Jeśli wystąpi błąd przy 2. obiekcie, operacja
 *      zostanie przerwana i 3. obiekt NIE zostanie zapisany. Gdyby ustawić `ordered: false`,
 *      MongoDB zapisałoby wszystkie poprawne obiekty, ignorując błędy pojedynczych sztuk.
 * =================================================================================
 */

// =================================================================================
// 🚀 WERSJA 1: NOWOCZESNY STANDARD (ES Modules - Aktywny kod)
// =================================================================================
// Aby ten kod zadziałał, upewnij się, że w package.json masz: "type": "module"

import { MongoClient } from "mongodb";

const url = "mongodb://localhost:27017";
const client = new MongoClient(url);
const dbName = "trainingdb";

async function mainModern() {
  try {
    // Połączenie z serwerem
    await client.connect();
    console.log("✅ [Modern] Pomyślnie połączono z serwerem MongoDB!");

    const db = client.db(dbName);
    const carsCollection = db.collection("cars");

    // Krok 3: Dodanie dwóch aut za pomocą insertOne()
    const car1 = { brand: "Toyota", name: "Yaris", color: "red" };
    const car2 = { brand: "Ford", name: "Focus", color: "blue" };

    const result1 = await carsCollection.insertOne(car1);
    console.log(`🏎️ [Modern] Dodano auto 1 (ID: ${result1.insertedId})`);

    const result2 = await carsCollection.insertOne(car2);
    console.log(`🏎️ [Modern] Dodano auto 2 (ID: ${result2.insertedId})`);

    // Krok 4: Dodanie tablicy aut za pomocą insertMany()
    const newCars = [
      { brand: "BMW", name: "M3", color: "black" },
      { brand: "Audi", name: "A4", color: "silver" },
    ];

    const resultMany = await carsCollection.insertMany(newCars);
    console.log(
      `📊 [Modern] Ilość zapisanych rekordów przez insertMany: ${resultMany.insertedCount}`,
    );
  } catch (error) {
    console.error("❌ [Modern] Wystąpił błąd:", error);
  } finally {
    // Zamknięcie połączenia
    await client.close();
    console.log("🔌 [Modern] Połączenie z bazą zostało zamknięte.");
  }
}

// Uruchomienie wersji nowoczesnej:
mainModern();

// =================================================================================
// 🏛️ WERSJA 2: WERSJA PODANA W KURSIE (CommonJS - Zakomentowana dla celów edukacyjnych)
// =================================================================================
// Aby ten kod zadziałał samodzielnie, w package.json musiałoby być: "type": "commonjs"
/*
const mongo = require("mongodb");
const MongoClient = mongo.MongoClient;

async function processDB() {
    const url = "mongodb://127.0.0.1:27017"; // Autor użył adresu IP zamiast localhost (to to samo)
    const client = new MongoClient(url);

    try {
        await client.connect();
        const db = client.db("trainingdb");
        const collection = db.collection("cars");

        // Dodanie aut przez insertOne
        await collection.insertOne({ brand: "Ford", name: "Taurus", color: "green" });
        await collection.insertOne({ brand: "Ford", name: "Mustang", color: "red" });

        const cars = [
            { brand: "Dodge", name: "Viper", color: "blue" },
            { brand: "Dodge", name: "Ram", color: "red" }
        ];

        // Dodanie aut przez insertMany z jawnym parametrem ordered
        const result = await collection.insertMany(cars, { ordered: true });
        console.log("Num cars saved:", result.insertedCount);
        
    } catch (err) {
        console.error(err);
    } finally {
        await client.close();
    }
}

// processDB(); // Zakomentowane, aby nie dublować wywołań
*/
