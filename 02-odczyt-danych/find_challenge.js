/**
 * =================================================================================
 * 📁 LEKCJA MONGODB: ODCZYT DANYCH (Wersja Kursowa vs Współczesny Standard)
 * =================================================================================
 *
 * 📄 OPIS ZADANIA:
 * 1. Połącz się z bazą danych "trainingdb" z użyciem osobnej asynchronicznej
 *    funkcji initDB() oraz bloku try...catch do wyłapania błędów połączenia.
 * 2. Stwórz asynchroniczną funkcję findCars(client, brand, resultsLimit), która:
 *    - Przefiltruje kolekcję "cars" po przekazanej marce (brand).
 *    - Ograniczy wyniki do wskazanej liczby (resultsLimit).
 *    - Sprawdzi ilość odczytanych rekordów, wyświetli je w konsoli i zwróci tablicę.
 * 3. Wywołaj funkcję dla marki "Ford" (limit 2) i zabezpiecz zamknięcie bazy.
 *
 * =================================================================================
 * 🏛️ WERSJA Z KURSU (CommonJS & Starsze praktyki - Zostawiona jako punkt odniesienia):
 * =================================================================================
 *
 * const mongo = require("mongodb");
 * const MongoClient = mongo.MongoClient;
 *
 * async function initDB() {
 *     const url = "mongodb://127.0.0.1:27017";
 *     let client = null;
 *     try {
 *         client = await new MongoClient(url); // ❌ BŁĄD SKŁADNIOWY (Operator new działa synchronicznie!)
 *         return client;
 *     } catch (err) { console.log(err); }
 * }
 *
 * async function findCars(client, brand, resultsLimit) {
 *     try {
 *         const data = client.db("trainingdb").collection("cars").find({brand}).limit(resultsLimit);
 *         const results = await data.toArray();
 *         if (results.length > 0) {
 *             console.log("Found: ", results.length, "cars");
 *             results.forEach((result) => { console.log(result); }); // 💡 Mało czytelne w konsoli
 *             return results;
 *         } else { return null; }
 *     } catch (err) { console.error(err); }
 * }
 *
 * async function main() {
 *     let client = null;
 *     try {
 *         client = await initDB();
 *         const cars = await findCars(client, "Ford", 2);
 *     } catch (err) { console.error(err); }
 *     finally {
 *         await client.close(); // ❌ Ryzyko wywalenia aplikacji (TypeError: Cannot read properties of null)
 *     }
 * }
 * main();
 *
 * =================================================================================
 * 🔬 REFRAKTORYZACJA I ANALIZA ARCHITEKTURY (Co poprawiono w kodzie poniżej):
 *
 * 1. ZMIANA SKŁADNI: `require()` zastąpiono nowoczesnym `import { MongoClient }`.
 * 2. USUNIĘCIE BŁĘDU `await new`: Słowo `await` przeniesiono na moment fizycznego
 *    nawiązywania połączenia sieciowego: `await client.connect();`.
 * 3. ODPORNOŚĆ NA AWARIE (Crash-resistance): W sekcji `finally` dodano warunek
 *    `if (client)`. Zapobiega to przerwaniu działania programu w przypadku, gdy baza
 *    będzie wyłączona i zmienna `client` pozostanie nullem.
 * 4. DEBUGOWANIE W KONSOLI: Pętlę `forEach` zastąpiono natywną metodą `console.table()`,
 *    która automatycznie generuje czytelną tabelę deweloperską z surowych danych.
 * =================================================================================
 */

// =================================================================================
// 🚀 NOWOCZESNA, ZOPTYMALIZOWANA WERSJA (ES Modules - Aktywny kod)
// =================================================================================

import { MongoClient } from "mongodb";

// Współczesny standard sieciowy używa nazwy "localhost" zamiast adresu IP "127.0.0.1"
const url = "mongodb://localhost:27017";
const dbName = "trainingdb";

/**
 * 🛰️ INICJALIZACJA BAZY DANYCH
 * Odpowiada za stworzenie obiektu i bezpieczne nawiązanie połączenia sieciowego.
 */
async function initDB() {
  // Poprawka: Obiekt tworzymy synchronicznie (bez await)
  const client = new MongoClient(url);

  try {
    // Poprawka: Czekamy na asynchroniczne połączenie z serwerem
    await client.connect();
    console.log("🔌 [DB] Pomyślnie połączono z serwerem MongoDB!");
    return client;
  } catch (err) {
    console.error("❌ [DB] Błąd krytyczny połączenia:", err.message);
    throw err; // Przekazujemy błąd wyżej do funkcji main()
  }
}

/**
 * 🔍 WYSZUKIWANIE DANYCH (CRUD: Read)
 * Pobiera dokumenty, filtruje, nakłada limit i prezentuje statystyki w tabeli.
 */
async function findCars(client, brand, resultsLimit) {
  try {
    const db = client.db(dbName);
    const carsCollection = db.collection("cars");

    // Łączenie metod (method chaining) bezpośrednio na kursorze MongoDB
    const results = await carsCollection
      .find({ brand: brand })
      .limit(resultsLimit)
      .toArray();

    // Sprawdzenie wyników i zaawansowane logowanie
    if (results.length > 0) {
      console.log(
        `📊 [Find] Znaleziono rekordy dla marki "${brand}" (Ilość: ${results.length}):`,
      );
      console.table(results); // Poprawka: Elegancka tabela zamiast surowych linii w forEach
      return results;
    } else {
      console.log(`⚠️ [Find] Brak wyników w kolekcji dla marki: "${brand}"`);
      return null;
    }
  } catch (err) {
    console.error(
      `❌ [Find] Błąd podczas przeszukiwania kolekcji:`,
      err.message,
    );
    throw err;
  }
}

/**
 * 🚀 GŁÓWNY PROCES APLIKACJI
 * Koordynuje działanie całego programu i dba o zwalnianie zasobów.
 */
async function main() {
  // Definicja przed blokiem try, aby zmienna była widoczna wreszcie w sekcji finally
  let client = null;

  try {
    // Krok 1: Bezpieczne pobranie połączonego klienta
    client = await initDB();

    // Krok 2: Wywołanie funkcji wyszukującej (Zadanie: Ford, limit 2)
    console.log("🔍 [App] Rozpoczynam procedurę wyszukiwania...");
    await findCars(client, "Ford", 2);
  } catch (err) {
    console.error(
      "💥 [App] Aplikacja została zatrzymana z powodu błędu:",
      err.message,
    );
  } finally {
    // Krok 3: Poprawka bezpieczeństwa - pasy bezpieczeństwa przed crashami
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
