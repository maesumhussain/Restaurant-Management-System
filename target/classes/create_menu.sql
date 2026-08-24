-- Insert Starters
INSERT INTO menu (name, price, description, is_available, calories, is_vegetarian, is_gluten_free, category, production_cost, profit_margin)
VALUES
('Guacamole', 6.50, 'Fresh avocado mashed with lime, onion, and cilantro.', 1, 200, 1, 1, 'starter', 4.06, 0.60),
('Queso Fundido', 7.00, 'Melted cheese dip with chorizo and tortillas.', 1, 350, 0, 1, 'starter', 4.12, 0.80),
('Tamales', 5.50, 'Corn masa filled with meat or cheese, wrapped in a corn husk.', 1, 300, 1, 0, 'starter', 3.24, 0.80),
('Elote (Mexican Street Corn)', 4.50, 'Grilled corn topped with mayonnaise, cheese, and chili powder.', 1, 250, 1, 0, 'starter', 2.65, 0.70),
('Ceviche', 8.50, 'Fresh fish marinated in lime juice with tomatoes, onion, and cilantro.', 1, 180, 0, 1, 'starter', 5.00, 0.70),
('Tostadas', 6.00, 'Crispy tortilla topped with beans, meat, lettuce, and cheese.', 1, 280, 0, 0, 'starter', 3.53, 0.70),
('Nachos', 7.50, 'Crispy tortilla chips topped with cheese, jalapeños, and beans.', 1, 400, 1, 1, 'starter', 4.41, 0.80),
('Sopa de Tortilla', 6.00, 'Tomato-based soup with crispy tortilla strips and avocado.', 1, 220, 1, 1, 'starter', 3.53, 0.70),
('Empanadas', 6.50, 'Savory pastries filled with meat, cheese, or vegetables.', 1, 350, 0, 0, 'starter', 3.82, 0.80),
('Chiles Rellenos', 7.50, 'Stuffed poblano peppers with cheese and tomato sauce.', 1, 370, 1, 0, 'starter', 4.41, 0.70);

-- Insert Mains
INSERT INTO menu (name, price, description, is_available, calories, is_vegetarian, is_gluten_free, category, production_cost, profit_margin)
VALUES
('Tacos al Pastor', 9.50, 'Marinated pork tacos with pineapple and onions.', 1, 450, 0, 1, 'main', 5.59, 0.85),
('Enchiladas', 10.00, 'Corn tortillas filled with meat or cheese, topped with chili sauce.', 1, 500, 1, 0, 'main', 5.88, 0.85),
('Burritos', 10.50, 'Flour tortilla filled with beans, rice, cheese, and meat.', 1, 600, 0, 0, 'main', 6.18, 0.85),
('Chimichangas', 11.00, 'Deep-fried burrito with cheese and salsa.', 1, 650, 0, 0, 'main', 6.47, 0.70),
('Pozole', 9.00, 'Traditional hominy soup with pork, radish, and cabbage.', 1, 400, 0, 1, 'main', 5.29, 0.80),
('Carne Asada', 12.00, 'Grilled steak served with rice, beans, and guacamole.', 1, 700, 0, 1, 'main', 7.06, 0.70),
('Chiles en Nogada', 11.50, 'Poblano pepper stuffed with picadillo and covered in walnut sauce.', 1, 580, 0, 1, 'main', 6.76, 0.70),
('Mole Poblano', 12.00, 'Chicken in a rich, spiced chocolate sauce.', 1, 550, 0, 0, 'main', 7.06, 0.70),
('Tamales de Pollo', 9.00, 'Chicken tamales with red or green sauce.', 1, 400, 0, 0, 'main', 5.29, 0.85),
('Fajitas', 11.50, 'Sizzling grilled chicken or beef with peppers and onions.', 1, 500, 0, 1, 'main', 6.76, 0.80);

-- Insert Desserts
INSERT INTO menu (name, price, description, is_available, calories, is_vegetarian, is_gluten_free, category, production_cost, profit_margin) VALUES 
    ('Chocolate Fudge Cake', 4.99, 'Rich chocolate sponge layered with chocolate fudge icing.', 1, 450, 1, 0, 'dessert', 2.94, 0.70),
    ('Vanilla Gelato', 3.49, 'Classic Italian vanilla gelato, smooth and creamy.', 1, 200, 1, 1, 'dessert', 2.05, 0.70),
    ('Strawberry Sundae', 4.79, 'Soft serve vanilla ice cream topped with fresh strawberries and syrup.', 1, 320, 1, 1, 'dessert', 2.82, 0.70),
    ('Caramel Waffle', 5.99, 'Crispy Belgian waffle drizzled with caramel sauce and served with whipped cream.', 1, 550, 1, 0, 'dessert', 3.52, 0.85),
    ('Nutella Crepe', 5.49, 'Thin crepe filled with Nutella and topped with powdered sugar.', 1, 480, 1, 0, 'dessert', 3.23, 0.70),
    ('Vegan Brownie', 3.99, 'Delicious, fudgy chocolate brownie made with plant-based ingredients.', 1, 350, 1, 1, 'dessert', 2.35, 0.70),
    ('Lotus Biscoff Cheesecake', 5.99, 'Creamy cheesecake with a crunchy Biscoff biscuit base.', 1, 600, 1, 0, 'dessert', 3.52, 0.85),
    ('Hot Chocolate Cookie Dough', 6.49, 'Warm gooey cookie dough served with vanilla ice cream and melted chocolate.', 1, 700, 1, 0, 'dessert', 3.82, 0.85),
    ('Raspberry Sorbet', 3.79, 'Refreshing raspberry sorbet, dairy-free and full of flavor.', 1, 180, 1, 1, 'dessert', 2.23, 0.70),
    ('Mint Chocolate Chip Ice Cream', 3.79, 'Yummy and minty chocolate chip ice-cream.', 1, 240, 1, 1, 'dessert', 2.23, 0.70),
    ('Glazed Doughnut', 2.49, 'Classic yeast-raised doughnut with a sweet vanilla glaze.', 1, 290, 1, 0, 'dessert', 1.46, 0.85);

-- Insert Drinks
INSERT INTO menu (name, price, description, is_available, calories, is_vegetarian, is_gluten_free, category, production_cost, profit_margin)
VALUES 
('Smart Water Still', 1.99, 'Pure, crisp, and refreshing still water.', 1, 0, 1, 1, 'beverage', 1.17, 0.80),
('Smart Water Sparkling', 2.49, 'Crisp and refreshing sparkling water.', 1, 0, 1, 1, 'beverage', 1.46, 0.70),
('Fanta Orange', 2.99, 'Classic fizzy orange soda with bold flavor.', 1, 150, 1, 1, 'beverage', 1.76, 0.85),
('Kids Menu Orange Juice', 1.99, 'Freshly squeezed orange juice for kids.', 1, 110, 1, 1, 'beverage', 1.17, 0.70),
('Frobishers Orange Juice', 3.49, 'Premium 100% orange juice with no added sugar.', 1, 130, 1, 1, 'beverage', 2.05, 0.85),
('Coca Cola', 2.99, 'Classic Coca-Cola with real sugar.', 1, 140, 1, 1, 'beverage', 1.76, 0.85),
('Coke Zero', 2.99, 'Zero sugar, full Coca-Cola taste.', 1, 0, 1, 1, 'beverage', 1.76, 0.85),
('Diet Coke', 2.99, 'Refreshing sugar-free cola.', 1, 0, 1, 1, 'beverage', 1.76, 0.80),
('Cawston Apple & Pear', 3.29, 'Pressed apple and pear juice with no added sugar.', 1, 120, 1, 1, 'beverage', 1.94, 0.70),
('Sprite', 2.99, 'Lemon-lime soda, crisp and refreshing.', 1, 140, 1, 1, 'beverage', 1.76, 0.70),
('SLUSH PUPPIES Blue Raspberry', 3.99, 'Refreshing blue raspberry-flavored ice slush.', 1, 180, 1, 1, 'beverage', 2.35, 0.70),
('Hot Chocolate', 3.49, 'Rich and creamy hot chocolate.', 1, 200, 1, 1, 'beverage', 2.05, 0.85),
('Mango and Lychee Bubble Shake', 4.99, 'Exotic mango and lychee shake with chewy boba.', 1, 250, 1, 1, 'beverage', 2.94, 0.80),
('Mango Fruit Bubble Tea', 4.49, 'Delicious mango-flavored bubble tea with tapioca pearls.', 1, 240, 1, 1, 'beverage', 2.64, 0.85),
('Vanilla Milk Bubble Tea', 4.49, 'Sweet vanilla milk tea with boba pearls.', 1, 230, 1, 1, 'beverage', 2.64, 0.85);

-- Insert sides
INSERT INTO menu (name, price, description, is_available, calories, is_vegetarian, is_gluten_free, category, production_cost, profit_margin)
VALUES
('Frijoles Refritos (Refried Beans)', 3.50, 'Mashed and fried beans with spices.', 1, 200, 1, 1, 'side', 2.06, 0.85),
('Arroz Mexicano (Mexican Rice)', 3.50, 'Rice cooked with tomatoes, garlic, and spices.', 1, 250, 1, 1, 'side', 2.06, 0.70),
('Pico de Gallo', 2.50, 'Fresh salsa with tomatoes, onions, and cilantro.', 1, 50, 1, 1, 'side', 1.47, 0.85),
('Guacamole Side', 4.00, 'Small portion of fresh guacamole.', 1, 100, 1, 1, 'side', 2.35, 0.85),
('Esquites', 3.50, 'Mexican street corn salad with cheese and lime.', 1, 180, 1, 1, 'side', 2.06, 0.85),
('Chips and Salsa', 3.00, 'Tortilla chips with fresh salsa.', 1, 300, 1, 1, 'side', 1.76, 0.70),
('Nopales (Cactus Salad)', 3.50, 'Tender cactus with onions and tomatoes.', 1, 100, 1, 1, 'side', 2.06, 0.80),
('Rajas con Crema', 4.50, 'Poblano peppers with cream and cheese.', 1, 220, 1, 0, 'side', 2.65, 0.85),
('Jalapeño Poppers', 4.00, 'Stuffed jalapeños with cheese.', 1, 280, 1, 0, 'side', 2.35, 0.70),
('Chorizo con Papas', 5.00, 'Spiced chorizo sausage with potatoes.', 1, 350, 0, 0, 'side', 2.94, 0.80);