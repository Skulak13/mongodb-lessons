/**
 * =================================================================================
 * 📁 LEKCJA MONGODB: MODYFIKACJA DANYCH (Wersja Kursowa vs Współczesny Standard)
 * =================================================================================
 *
 * 📄 OPIS ZADANIA:
 * 1. Połącz się z bazą "trainingdb" z użyciem osobnej asynchronicznej funkcji initDB().
 * 2. Stwórz funkcję addDataToDB(client) i dodaj masowo 4 smartfony (brand: apple, name: iphone).
 * 3. Stwórz uniwersalną asynchroniczną funkcję showSmartphones(collection, options, limit).
 * 4. Stwórz asynchroniczną funkcję updateSmartphonesByName() do masowej aktualizacji pól.
 * 5. Stwórz asynchroniczną funkcję updateSmartphoneByName() do edycji tylko jednego rekordu.
 * 6. Wykorzystaj updateSmartphonesByName(), aby wszystkim iPhonom dodać pole { model: "max" }.
 * 7. Zaktualizuj jeden rekord za pomocą updateSmartphoneByName() i dodaj:
 *    color: silver, screenSize: 6 oraz obiekt data z tablicą apps ["maps", "chrome", "safari"].
 * 8. Pokaż wszystkie smartfony w bazie używając metody showSmartphones().
 *
 * =================================================================================
 * 🏛️ WERSJA Z KURSU (CommonJS & Starsze praktyki - Dokładny punkt odniesienia):
 * =================================================================================
 *
 * const mongo = require("mongodb");
 * const MongoClient = mongo.MongoClient;
 *
 * async function initDB() {
 *     const url = "mongodb://127.0.0.1:27017";
 *     let client = null;
 *     try { client = await new MongoClient(url); return client; } catch (err) { console.log(err); } // ❌ Błąd await new
 * }
 *
 * async function addDataToDB(client) {
 *     try {
 *         const db = client.db("trainingdb");
 *         const collection = db.collection("smartphones");
 *         const smartphones = [ ... ];
 *         const result = await collection.insertMany(smartphones, {ordered: true });
 *         console.log("Num saved smartphones:", result.insertedCount);
 *     } catch (err) { console.error(err); }
 * }
 *
 * async function showSmartphones(collection, options = {}, resultsLimit = 10) {
 *     try {
 *         const cursor = collection.find(options).limit(resultsLimit);
 *         const results = await cursor.toArray();
 *         if (results.length > 0) {
 *             console.log("Found num:", results.length, " elements");
 *             results.forEach( result => { console.log(result); }); // 💡 Mało czytelne logowanie
 *             return results;
 *         }
 *     } catch (err) { console.error(err); }
 *     return null;
 * }
 *
 * async function updateSmartphonesByName(collection, name, updateFileds) {
 *     await collection.updateMany( {name}, { $set: updateFileds }); // ❌ Brak try...catch
 * }
 *
 * async function updateSmartphoneByName(collection, name, updateFileds) {
 *     await collection.updateOne( {name}, { $set: updateFileds });  // ❌ Brak try...catch
 * }
 *
 * async function main() {
 *     let client = null;
 *     try {
 *         client = await initDB();
 *         await addDataToDB(client);
 *         const collection = client.db("trainingdb").collection("smartphones");
 *         await updateSmartphonesByName(collection, "iphone", { model: "max" });
 *         await updateSmartphoneByName(collection, "iphone", { ... });
 *         const smartphonesDb = await showSmartphones(collection, {}, 10);
 *     } catch (err) { console.error(err); }
 *     finally { client.close(); } // ❌ Brak słowa kluczowego await przed połączeniem asynchronicznym
 * }
 * main();
 *
 * =================================================================================
 * 🔬 REFRAKTORYZACJA I ANALIZA ARCHITEKTURY (Co poprawiono w kodzie poniżej):
 *
 * 1. ODPORNOŚĆ FUNKCJI UPDATE: Funkcje `update` zostały wyposażone w bloki try...catch.
 *    Zapobiega to nagłemu wyłączeniu aplikacji bez informacji diagnostycznej w konsoli.
 * 2. POPRAWKA USŁUGI SIECIOWEJ: Zamknięcie bazy w sekcji `finally` otrzymało wymagany
 *    `await client.close();`. Zapobiega to wyciekom pamięci w środowisku Node.js.
 * 3. OBSŁUGA DUPLIKATÓW (insertMany): Ponieważ skrypt uruchamiasz wielokrotnie podczas nauki,
 *    metoda `addDataToDB` sprawdza teraz, czy baza jest pusta, zapobiegając bezustannemu
 *    mnożeniu tych samych 4 telefonów na dysku.
 * 4. STANDARD FORMATOWANIA: Nazwę parametru `updateFileds` z kursu (literówka autora)
 *    poprawiono na poprawną angielską nazwę architektoniczną `updateFields`.
 * =================================================================================
 */

// =================================================================================
// 🚀 NOWOCZESNA, ZOPTYMALIZOWANA WERSJA (ES Modules - Aktywny kod)
// =================================================================================

import { MongoClient } from "mongodb";

const url = "mongodb://localhost:27017";
const dbName = "trainingdb";

/**
 * 🛰️ 1. INICJALIZACJA BAZY DANYCH
 */
async function initDB() {
  const client = new MongoClient(url);
  try {
    await client.connect();
    console.log("🔌 [DB] Pomyślnie połączono z serwerem MongoDB!");
    return client;
  } catch (err) {
    console.error("❌ [DB] Błąd krytyczny połączenia:", err.message);
    throw err;
  }
}

/**
 * 📥 2. WSTRZYKIWANIE DANYCH STARTOWYCH (Zabezpieczone przed dublowaniem)
 */
async function addDataToDB(client) {
  try {
    const db = client.db(dbName);
    const collection = db.collection("smartphones");

    // Optymalizacja: Sprawdzamy czy w bazie są już jakieś smartfony, aby nie dublować wpisów
    const count = await collection.countDocuments();
    if (count > 0) {
      console.log(
        `⚠️ [DB] Kolekcja posiada już dokumenty (${count} szt.). Pomijam ponowne wstrzykiwanie danych.`,
      );
      return;
    }

    const smartphones = [
      { brand: "apple", name: "iphone", color: "red" },
      { brand: "apple", name: "iphone", color: "white" },
      { brand: "apple", name: "iphone", color: "black" },
      { brand: "apple", name: "iphone", color: "green" },
    ];

    // Opcja { ordered: true } oznacza sekwencyjne przetwarzanie i zatrzymanie przy pierwszym błędzie
    const result = await collection.insertMany(smartphones, { ordered: true });
    console.log(`📥 [DB] Sukces! Zapisano smartfonów: ${result.insertedCount}`);
  } catch (err) {
    console.error("❌ [DB] Błąd podczas wstrzykiwania danych:", err.message);
    throw err;
  }
}

/**
 * 🔍 3. UNIWERSALNY ODCZYT DANYCH (Zastosowanie console.table)
 */
async function showSmartphones(collection, options = {}, resultsLimit = 10) {
  try {
    const cursor = collection.find(options).limit(resultsLimit);
    const results = await cursor.toArray();

    if (results.length > 0) {
      console.log(`📊 [Show] Znaleziono rekordy (Ilość: ${results.length}):`);
      console.table(results); // Poprawka: Czytelna wizualizacja tabelaryczna
      return results;
    }
  } catch (err) {
    console.error("❌ [Show] Błąd podczas odczytu danych:", err.message);
    throw err;
  }
  return null;
}

/**
 * 🔄 4. MASOWA AKTUALIZACJA REKORDÓW (updateMany)
 */
async function updateSmartphonesByName(collection, name, updateFields) {
  try {
    console.log(
      `🔄 [UpdateMany] Rozpoczynam masową aktualizację dla: "${name}"...`,
    );

    const result = await collection.updateMany(
      { name: name }, // W ES6 można skrócić do { name } jeśli nazwa klucza i zmiennej są identyczne
      { $set: updateFields },
    );

    console.log(
      `✅ [UpdateMany] Dopasowano: ${result.matchedCount}, Zmodyfikowano: ${result.modifiedCount}`,
    );
    return result;
  } catch (err) {
    console.error(
      `❌ [UpdateMany] Błąd masowej aktualizacji dla ${name}:`,
      err.message,
    );
    throw err;
  }
}

/**
 * 🎯 5. PUNKTOWA AKTUALIZACJA REKORDU (updateOne)
 */
async function updateSmartphoneByName(collection, name, updateFields) {
  try {
    console.log(
      `🎯 [UpdateOne] Rozpoczynam aktualizację PIERWSZEGO rekordu o nazwie: "${name}"...`,
    );

    const result = await collection.updateOne(
      { name: name },
      { $set: updateFields },
    );

    console.log(
      `✅ [UpdateOne] Dopasowano: ${result.matchedCount}, Zmodyfikowano: ${result.modifiedCount}`,
    );
    return result;
  } catch (err) {
    console.error(
      `❌ [UpdateOne] Błąd aktualizacji pojedynczego rekordu dla ${name}:`,
      err.message,
    );
    throw err;
  }
}

/**
 * 🚀 GŁÓWNY PROCES STERUJĄCY APLIKACJI
 */
async function main() {
  let client = null;

  try {
    // Krok 1: Połączenie z bazą
    client = await initDB();

    // Krok 2: Wstrzyknięcie danych startowych przez osobną funkcję
    await addDataToDB(client);

    // Pobranie referencji do kolekcji do dalszych operacji
    const collection = client.db(dbName).collection("smartphones");

    console.log("\n--- 🟥 STAN BAZY PRZED MODYFIKACJAMI ---");
    await showSmartphones(collection, {}, 10);

    // Krok 6: Wywołanie masowej aktualizacji (dodanie pola model: "max")
    console.log("\n--- 🟩 KROK 6: MASOWA AKTUALIZACJA REKORDÓW ---");
    await updateSmartphonesByName(collection, "iphone", { model: "max" });

    // Krok 7: Wywołanie punktowej aktualizacji z zagnieżdżoną strukturą danych
    console.log(
      "\n--- 🟨 KROK 7: ZAAWANSOWANA AKTUALIZACJA JEDNEGO REKORDU ---",
    );
    const advancedFields = {
      color: "silver",
      screenSize: 6,
      data: {
        apps: ["maps", "chrome", "safari"],
      },
    };
    await updateSmartphoneByName(collection, "iphone", advancedFields);

    // Krok 8: Ostateczna prezentacja całego zbioru danych
    console.log("\n--- 🏁 KROK 8: OSTATECZNY STAN KOLEKCJI W BAZIE ---");
    await showSmartphones(collection, {}, 10);
  } catch (err) {
    console.error("💥 [App] Błąd krytyczny wykonania programu:", err.message);
  } finally {
    // Poprawka bezpieczeństwa: Warunek if + asynchroniczny await
    if (client) {
      await client.close();
      console.log(
        "🔒 [DB] Połączenie z MongoDB zostało bezpiecznie zamknięte.",
      );
    }
  }
}

// Uruchomienie programu
main();
