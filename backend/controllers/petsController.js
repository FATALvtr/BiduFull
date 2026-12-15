
const db = require('../database/database');

// Cadastrar pet
const cadastrarPet = (req, res) => {
    try {
        const {
            usuario_id,
            nome,
            especie,
            raca,
            idade,
            porte
        } = req.body;

        if (!usuario_id || !nome || !especie) {
            return res.status(400).json({
                mensagem: 'Informe o tutor, nome e espécie do pet!'
            });
        }

        // Verificar se o tutor existe
        const tutor = db.prepare(`
            SELECT id FROM usuarios
            WHERE id = ? AND tipoPerfil = 'tutor'
        `).get(usuario_id);

        if (!tutor) {
            return res.status(404).json({
                mensagem: 'Tutor não encontrado!'
            });
        }

        // Salvar pet no banco
        const resultado = db.prepare(`
            INSERT INTO pets
            (usuario_id, nome, especie, raca, idade, porte)
            VALUES (?, ?, ?, ?, ?, ?)
        `).run(
            usuario_id,
            nome.trim(),
            especie,
            raca || null,
            idade ?? null,
            porte || null
        );

        return res.status(201).json({
            mensagem: 'Pet cadastrado com sucesso!',
            id: resultado.lastInsertRowid
        });

    } catch (erro) {
        console.error(erro);

        return res.status(500).json({
            mensagem: 'Erro ao cadastrar pet.'
        });
    }
};

// Listar pets de um tutor
const listarPets = (req, res) => {
    const { usuario_id } = req.params;

    const pets = db.prepare(`
        SELECT * FROM pets
        WHERE usuario_id = ?
    `).all(usuario_id);

    return res.status(200).json(pets);
};

module.exports = {
    cadastrarPet,
    listarPets
};
