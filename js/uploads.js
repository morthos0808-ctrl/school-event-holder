/*
  Browser-only uploads for assemblies and events.
  Files are stored in IndexedDB, so they persist for this browser/device but
  are not shared with other visitors. A future backend can replace these
  helpers without changing the page code.

  Record shapes:
    assembly: { id, assembly, name, type, size, added, blob }
    event:    { id, event, section, name, type, size, added, blob }
*/

const UPLOAD_DB_NAME = "school-event-holder-uploads";
const UPLOAD_DB_VERSION = 2;
const UPLOAD_STORE = "assemblyFiles";
const EVENT_UPLOAD_STORE = "eventFiles";

function openUploadDb() {
  return new Promise(function (resolve, reject) {
    if (typeof indexedDB === "undefined") {
      reject(new Error("IndexedDB is not available"));
      return;
    }

    const request = indexedDB.open(UPLOAD_DB_NAME, UPLOAD_DB_VERSION);

    request.onupgradeneeded = function () {
      const db = request.result;
      if (!db.objectStoreNames.contains(UPLOAD_STORE)) {
        const store = db.createObjectStore(UPLOAD_STORE, { keyPath: "id" });
        store.createIndex("assembly", "assembly", { unique: false });
      }
      if (!db.objectStoreNames.contains(EVENT_UPLOAD_STORE)) {
        const eventStore = db.createObjectStore(EVENT_UPLOAD_STORE, {
          keyPath: "id"
        });
        eventStore.createIndex("event", "event", { unique: false });
        eventStore.createIndex("section", "section", { unique: false });
      }
    };

    request.onsuccess = function () {
      resolve(request.result);
    };

    request.onerror = function () {
      reject(request.error);
    };
  });
}

function listUploads() {
  return openUploadDb().then(function (db) {
    return new Promise(function (resolve, reject) {
      const transaction = db.transaction(UPLOAD_STORE, "readonly");
      const request = transaction.objectStore(UPLOAD_STORE).getAll();

      request.onsuccess = function () {
        resolve(request.result || []);
      };

      request.onerror = function () {
        reject(request.error);
      };
    });
  });
}

function addUploads(records) {
  return openUploadDb().then(function (db) {
    return new Promise(function (resolve, reject) {
      const transaction = db.transaction(UPLOAD_STORE, "readwrite");
      const store = transaction.objectStore(UPLOAD_STORE);

      records.forEach(function (record) {
        store.put(record);
      });

      transaction.oncomplete = function () {
        resolve(records);
      };

      transaction.onerror = function () {
        reject(transaction.error);
      };
    });
  });
}

function deleteUpload(id) {
  return openUploadDb().then(function (db) {
    return new Promise(function (resolve, reject) {
      const transaction = db.transaction(UPLOAD_STORE, "readwrite");
      transaction.objectStore(UPLOAD_STORE).delete(id);

      transaction.oncomplete = function () {
        resolve();
      };

      transaction.onerror = function () {
        reject(transaction.error);
      };
    });
  });
}

function listEventUploads() {
  return openUploadDb().then(function (db) {
    return new Promise(function (resolve, reject) {
      const transaction = db.transaction(EVENT_UPLOAD_STORE, "readonly");
      const request = transaction.objectStore(EVENT_UPLOAD_STORE).getAll();

      request.onsuccess = function () {
        resolve(request.result || []);
      };

      request.onerror = function () {
        reject(request.error);
      };
    });
  });
}

function addEventUploads(records) {
  return openUploadDb().then(function (db) {
    return new Promise(function (resolve, reject) {
      const transaction = db.transaction(EVENT_UPLOAD_STORE, "readwrite");
      const store = transaction.objectStore(EVENT_UPLOAD_STORE);

      records.forEach(function (record) {
        store.put(record);
      });

      transaction.oncomplete = function () {
        resolve(records);
      };

      transaction.onerror = function () {
        reject(transaction.error);
      };
    });
  });
}

function deleteEventUpload(id) {
  return openUploadDb().then(function (db) {
    return new Promise(function (resolve, reject) {
      const transaction = db.transaction(EVENT_UPLOAD_STORE, "readwrite");
      transaction.objectStore(EVENT_UPLOAD_STORE).delete(id);

      transaction.oncomplete = function () {
        resolve();
      };

      transaction.onerror = function () {
        reject(transaction.error);
      };
    });
  });
}
