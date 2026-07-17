/**
 * =================================================================================
 * 📁 LEKCJA MONGODB: PEŁNY CYKL CRUD (Wersja Kursowa vs Współczesny Standard)
 * =================================================================================
 *
 * 📄 OPIS ZADANIA:
 * 1. Połącz się z bazą "trainingdb" oraz kolekcją "students".
 * 2. Dodaj funkcję generateRandomStudent() (losowy wiek 18-50, polskie miasta, imiona/nazwiska).
 * 3. Stwórz funkcję getStudents(collection, options, resultsLimit) do pobierania danych.
 * 4. Stwórz funkcję updateStudent() do aktualizacji jednego rekordu.
 * 5. Stwórz funkcję updateStudents() do masowej aktualizacji rekordów.
 * 6. Stwórz funkcję deleteStudents() wykorzystującą metodę deleteMany().
 * 7. Jeśli baza jest pusta, wstrzyknij automatycznie 20 losowych rekordów.
 * 8. Skasuj studentki o imieniu "Kasia" i wyświetl raport z usunięcia.
 * 9. Pobierz maksymalnie 100 studentów i pokaż ich ilość w bazie.
 * 10. Przefiltruj studentów przy użyciu operatora porównania { age: { $gt: 30 } }.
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
 *     try { client = await new MongoClient(url); return client; } catch (err) { console.log(err); } // ❌ Niepotrzebne użycie await.
 * }
 *
 * function getRandomElFromArr(arr) { return arr[ Math.floor(Math.random() * arr.length )]; }
 *
 * function generateRandomStudent() {
 *     const namesArr = ["Ania", "Ola", "Kasia", "Ania", "Basia", "Zosia", "Zuzanna", "Kinga", "Jola"];
 *     const surnameArr = ["Kowalska", "Adamska", "Zuzińska", "Barska", "Kasińska"];
 *     const age = 18 + Math.floor(Math.random() * (50 - 18)); // ❌ Błąd matematyczny (brak wieku 50)
 *     const cityArr = ["Warszawa", "Poznań", "Łódź", "Kraków", "Gdańsk", "Szczecin"];
 *     return { name: getRandomElFromArr(namesArr), surname: getRandomElFromArr(surnameArr), age: age, city: getRandomElFromArr(cityArr) };
 * }
 *
 * async function addDataToDB(client) { ... }
 *
 * async function getStudents(collection, options = {}, resultsLimit = 5) { ... }
 *
 * async function updateStudent(collection, options, updateFields) { await collection.updateOne(options, {$set: updateFields}); } // ❌ Brak try...catch
 * async function updateStudents(collection, options, updateFields) { await collection.updateMany(options, {$set: updateFields}); } // ❌ Brak try...catch
 * async function deleteStudents(collection, options) { return await collection.deleteMany(options); } // ❌ Brak try...catch
 *
 * async function main() {
 *     let client = null;
 *     try {
 *         client = await initDB();
 *         const collection = client.db("trainingdb").collection("students");
 *         const studentsData = await collection.find({}).toArray(); // ❌ Nieoptymalne (pobieranie całej bazy do sprawdzenia length)
 *         if (studentsData.length == 0) await addDataToDB(client);
 *         ...
 *     } catch (err) { console.error(err); }
 *     finally { if (client) client.close(); } // ❌ Brak await przy operacji asynchronicznej close()
 * }
 * main();
 *
 * =================================================================================
 * 🔬 REFRAKTORYZACJA I ANALIZA ARCHITEKTURY (Co poprawiono w kodzie poniżej):
 *
 * 1. ZAMKNIĘCIE PRZEDZIAŁU LOSOWANIA: Naprawiono wzór Math.random() w wieku studenta.
 *    Wprowadzenie `(max - min + 1)` gwarantuje, że wiek 50 lat jest poprawnie losowany.
 * 2. OPTYMALIZACJA WYDAJNOŚCIOWA: Kosztowną operację `.find({}).toArray()` zastąpiono
 *    natywną, wydajniejsza operacja liczenia dokumentów `await collection.countDocuments()`.
 * 3. Lepsza izolacja błędów: Każda funkcja typu CRUD otrzymała własną izolację
 *    błędów try...catch, chroniąc główny wątek aplikacji przed nagłym zatrzymaniem.
 * 4. KONTROLA ASYNCHRONICZNOŚCI: Dodano brakujący `await` przed `client.close()`, co
 *    gwarantuje, że proces Node.js poprawnie i czysto zwalnia wątki sieciowe systemu.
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
    console.error("❌ [DB] Błąd krytyczny połączenia sieciowego:", err.message);
    throw err;
  }
}

/**
 * 🛠️ FUNKCJA POMOCNICZA: Losowanie elementu z tablicy
 */
function getRandomElFromArr(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

/**
 * 👤 2. GENERATOR LOSOWYCH DANYCH TESTOWYCH (Mock Data)
 */
function generateRandomStudent() {
  const namesArr = [
    "Ania",
    "Ola",
    "Kasia",
    "Ania",
    "Basia",
    "Zosia",
    "Zuzanna",
    "Kinga",
    "Jola",
  ];
  const surnameArr = ["Kowalska", "Adamska", "Zuzińska", "Barska", "Kasińska"];
  const cityArr = [
    "Warszawa",
    "Poznań",
    "Łódź",
    "Kraków",
    "Gdańsk",
    "Szczecin",
  ];

  // Poprawka: Wzór na domknięty zakres liczb (uwzględnia poprawnie wiek 50)
  const age = Math.floor(Math.random() * (50 - 18 + 1)) + 18;

  return {
    name: getRandomElFromArr(namesArr),
    surname: getRandomElFromArr(surnameArr),
    age: age,
    city: getRandomElFromArr(cityArr),
  };
}

/**
 * 📥 7. WSTRZYKIWANIE PACZKI REKORDÓW (Bulk Insert)
 */
async function addDataToDB(client) {
  try {
    const db = client.db(dbName);
    const collection = db.collection("students");
    const students = [];

    // Generowanie 20 losowych obiektów
    for (let i = 0; i < 20; i++) {
      students.push(generateRandomStudent());
    }

    const result = await collection.insertMany(students, { ordered: true });
    console.log(
      `📥 [Insert] Sukces! Zapisano losowych studentów: ${result.insertedCount}`,
    );
  } catch (err) {
    console.error(
      "❌ [Insert] Błąd podczas wstrzykiwania danych:",
      err.message,
    );
    throw err;
  }
}

/**
 * 🔍 3. UNIWERSALNY ODCZYT DANYCH (CRUD: Read)
 */
async function getStudents(collection, options = {}, resultsLimit = 5) {
  try {
    const results = await collection
      .find(options)
      .limit(resultsLimit)
      .toArray();

    if (results.length > 0) {
      console.log(
        `📊 [Get] Znaleziono rekordy dla kryteriów ${JSON.stringify(options)} (Ilość: ${results.length}):`,
      );
      console.table(results); // Profesjonalna prezentacja w terminalu
      return results;
    }
  } catch (err) {
    console.error("❌ [Get] Błąd podczas odczytu danych:", err.message);
    throw err;
  }
  return null; //Lepiej zwracać [] (pustą tablicę). null może powodować błędy u kogoś kto nie sprawdzi if (students).
}

/**
 * 🎯 4. MODYFIKACJA POJEDYNCZEGO REKORDU (CRUD: Update)
 */
async function updateStudent(collection, options, updateFields) {
  try {
    const result = await collection.updateOne(options, { $set: updateFields });
    console.log(
      `✅ [UpdateOne] Dopasowano: ${result.matchedCount}, Zmodyfikowano: ${result.modifiedCount}`,
    );
    return result;
  } catch (err) {
    console.error(
      "❌ [UpdateOne] Błąd edycji pojedynczego studenta:",
      err.message,
    );
    throw err;
  }
}

/**
 * 🔄 5. MASOWA MODYFIKACJA REKORDÓW (CRUD: Update Many)
 */
async function updateStudents(collection, options, updateFields) {
  try {
    const result = await collection.updateMany(options, { $set: updateFields });
    console.log(
      `✅ [UpdateMany] Dopasowano masowo: ${result.matchedCount}, Zmodyfikowano: ${result.modifiedCount}`,
    );
    return result;
  } catch (err) {
    console.error(
      "❌ [UpdateMany] Błąd masowej aktualizacji studentów:",
      err.message,
    );
    throw err;
  }
}

/**
 * 🗑️ 6. MASOWE USUWANIE DANYCH (CRUD: Delete)
 */
async function deleteStudents(collection, options) {
  try {
    const result = await collection.deleteMany(options);
    return result;
  } catch (err) {
    console.error("❌ [DeleteMany] Błąd usuwania rekordów:", err.message);
    throw err;
  }
}

/**
 * 🚀 GŁÓWNY PROCES STERUJĄCY APLIKACJI
 */
async function main() {
  let client = null;

  try {
    client = await initDB();
    const collection = client.db(dbName).collection("students");

    // Krok 7: Optymalne sprawdzenie liczby dokumentów (zamiast pobierania całej tablicy)
    const currentCount = await collection.countDocuments();
    console.log(
      `📊 [DB] Aktualny stan licznika kolekcji: ${currentCount} rekordów.`,
    );

    if (currentCount === 0) {
      await addDataToDB(client);
    }

    // Krok 8: Skasowanie studentek o imieniu "Kasia"
    console.log("\n--- 🧹 KROK 8: USUWANIE REKORDÓW ('Kasia') ---");
    let deleteResult = await deleteStudents(collection, { name: "Kasia" });
    console.log(
      `📊 [Delete] Raport: Permanentnie skasowano ${deleteResult.deletedCount} studentek o imieniu Kasia.`,
    );

    // Krok 9: Wywołanie getStudents() dla maksymalnie 100 rekordów
    console.log("\n--- 🏁 KROK 9: POBRANIE PEŁNEJ LISTY (Maks 100) ---");
    const students = await getStudents(collection, {}, 100);
    if (students) {
      console.log(
        `📊 [Get] Raport: Liczba studentów aktualnie znajdujących się w bazie: ${students.length}`,
      );
    }

    // Krok 10: Wywołanie getStudents() z operatorem porównania matematycznego $gt (wiek > 30)
    console.log("\n--- 🧮 KROK 10: ZAAWANSOWANE FILTROWANIE (Wiek > 30) ---");
    const seniorData = await getStudents(collection, { age: { $gt: 30 } }, 100);
    if (seniorData) {
      console.log(
        `📊 [Get] Raport: Liczba studentów spełniających kryterium (wiek > 30): ${seniorData.length}`,
      );
    }
  } catch (err) {
    console.error(
      "💥 [App] Wystąpił błąd krytyczny w głównym wątku:",
      err.message,
    );
  } finally {
    // Poprawka bezpieczeństwa: Dodano wymagany 'await' przy zamykaniu asynchronicznym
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
