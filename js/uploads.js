/*
  Browser-only uploads for assemblies.
  Files are stored in IndexedDB, so they persist for this browser/device but
  are not shared with other visitors. A future backend can replace these
  helpers without changing the page code.

  Record shape:
    { id, assembly, name, type, size, added, blob }
*/

const UPLOAD_DB_NAME = "school-event-holder-uploads";
const UPLOAD_DB_VERSION = 1;
const UPLOAD_STORE = "assemblyFiles";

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
