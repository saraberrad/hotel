USE hotel_db;

INSERT IGNORE INTO extra_items (code, name, description, unit_price, tax_rate, active) VALUES
('MINIBAR', 'Minibar', 'Consommations minibar', 15.00, 10.00, TRUE),
('PETITDEJ', 'Petit-dejeuner', 'Supplement petit-dejeuner', 12.00, 10.00, TRUE);
