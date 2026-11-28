CREATE TABLE categorias (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL UNIQUE,
    descricao TEXT
);

CREATE TABLE celulares (
    id INT AUTO_INCREMENT PRIMARY KEY,
    id_categoria INT,
    modelo VARCHAR(150) NOT NULL,
    marca VARCHAR(100) NOT NULL,
    preco DECIMAL(10, 2),
    CONSTRAINT fk_categoria_celular FOREIGN KEY (id_categoria) REFERENCES categorias(id)
);

SELECT * FROM celulares ORDER BY preco DESC;
SELECT * FROM celulares ORDER BY preco ASC;

SELECT * FROM categorias ORDER BY nome DESC;
SELECT * FROM categorias ORDER BY nome ASC;

-- Primeiro a categoria
INSERT INTO categorias (nome) 
VALUES ('Barato/Entrada (Linha Galaxy A):'),
('Intermediário (Linha Galaxy A):'),
('Intermediario premium (Linha Galaxy A):'), 
('Premium/Flagship Killer (Linha S FE):'), 
('Top de Linha/Premium (Linha S):');

-- Depois o celular vinculado ao ID da categoria
INSERT INTO celulares (modelo, marca, preco, id_categoria)
VALUES ('Galaxy A07 8GB RAM (256GB)', 'Samsung', 1234.05, 1),
('Galaxy A17 8GB RAM (256GB)', 'Samsung', 1661.55, 1),
('Galaxy A17 5G 4GB RAM (128GB)', 'Samsung', 1661.55, 1),
('Galaxy A26 5G 8GB RAM (256GB)', 'Samsung', 1793.38, 1),
('Galaxy A56 5G 8GB RAM (256GB)', 'Samsung', 3699.00, 2),
('Galaxy A56 5G 8GB RAM (128GB)', 'Samsung', 3299.00, 2),
('Galaxy A36 5G 8GB (256GB)', 'Samsung', 3134.05, 2),
('Galaxy A36 5G 8GB (128GB)', 'Samsung', 2849.05, 2),
('Galaxy A57 5G 8GB (256GB)', 'Samsung', 3599.10, 3),
('Galaxy A57 5G 8GB (128GB)', 'Samsung', 2753.23, 3),
('Galaxy A37 5G 8GB (256GB)', 'Samsung', 3239.10, 3),
('Galaxy A37 5G 8GB (128GB)', 'Samsung', 2969.10, 3),
('Galaxy S25 FE 8GB (256GB)', 'Samsung', 4221.10, 4),
('Galaxy S25 FE 8GB (128GB)', 'Samsung', 4749.05, 4),
('Galaxy S24 FE 8GB (256GB)', 'Samsung', 5699.00, 4),
('Galaxy S24 FE 8GB (128GB)', 'Samsung', 4299.00, 4),
('Galaxy S26 5G 12GB (512GB)', 'Samsung', 8189.10, 5),
('Galaxy S26 5G 12GB (256GB)', 'Samsung', 6749.10, 5),
('Galaxy S26+ 5G 12GB (512GB)', 'Samsung', 9719.10, 5),
('Galaxy S26+ 5G 12GB (256GB)', 'Samsung', 8279.10, 5),
('Galaxy S26 Uultra 5G 12GB (1TB)', 'Samsung', 13949.10, 5), 
('Galaxy S26 Ultra 5G 12GB (512GB)', 'Samsung', 11789.10, 5),
('Galaxy S26 Ultra 5G 12GB (256GB)', 'Samsung', 10349.10, 5);
