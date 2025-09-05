/**
 * Sets an item in localStorage. It serializes the value to a JSON string.
 *
 * @param key The key of the item to set.
 * @param value The value to store.
 */
export const setItem = <T>(key: string, value: T): void => {
  try {
    const serializedValue = JSON.stringify(value);
    localStorage.setItem(key, serializedValue);
  } catch (error) {
    console.error("Error setting item in localStorage:", error);
  }
};

/**
 * Retrieves an item from localStorage and deserializes it.
 *
 * @param key The key of the item to retrieve.
 * @returns The retrieved value, or null if the item is not found or an error occurs.
 */
export const getItem = <T>(key: string): T | null => {
  try {
    const serializedValue = localStorage.getItem(key);
    if (serializedValue === null) {
      return null;
    }
    return JSON.parse(serializedValue) as T;
  } catch (error) {
    console.error("Error getting item from localStorage:", error);
    return null;
  }
};

/**
 * Deletes an item from localStorage.
 *
 * @param key The key of the item to delete.
 */
export const removeItem = (key: string): void => {
  try {
    localStorage.removeItem(key);
  } catch (error) {
    console.error("Error removing item from localStorage:", error);
  }
};