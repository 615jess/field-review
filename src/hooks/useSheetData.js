import { useState, useEffect } from 'react';
import Papa from 'papaparse';

// SECURITY UPDATE: Point this GID specifically to your "Public_View" tab
// This prevents the app from downloading sensitive columns (like phone numbers)
const SHEET_ID = '1AM6fMxr0aR7FHmmL4iQJCk7T_BzMTY17SyQdZ1xG-28';
const GID = '44446723';

export const useSheetData = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        // Using the Google Visualization API endpoint which often has better CORS support
        // and works reliably for "Anyone with the link can view" sheets
        const url = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?tqx=out:csv&gid=${GID}`;

        const response = await fetch(url);
        if (!response.ok) {
          throw new Error('Data access error (401/403). Please ensure your Google Sheet is set to "Anyone with the link can view" and is "Published to the web".');
        }

        const csvText = await response.text();

        Papa.parse(csvText, {
          header: true,
          skipEmptyLines: true,
          complete: (results) => {
            // Clean up headers to match our App.jsx expectations
            const cleanedData = results.data.map(row => {
              const newRow = {};
              Object.keys(row).forEach(key => {
                const cleanKey = key.trim().toLowerCase().replace(/ /g, '_');
                newRow[cleanKey] = row[key];
              });
              return newRow;
            });
            setData(cleanedData);
            setError(null);
          },
          error: (err) => {
            setError('Error parsing CSV data: ' + err.message);
          }
        });

      } catch (err) {
        console.error('Error loading sheet:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  return { data, loading, error };
};
