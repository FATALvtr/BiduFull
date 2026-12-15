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

// Buscar pet por id
const buscarPet = (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id)) {
            return res.status(400).json({
                mensagem: 'Id inválido!'
            });
        }

        const pet = db.prepare(
            'SELECT * FROM pets WHERE id = ?'
        ).get(id);

        if (!pet) {
            return res.status(404).json({
                mensagem: 'Pet não encontrado!'
            });
        }

        return res.status(200).json(pet);

    } catch (erro) {
        console.error(erro);

        return res.status(500).json({
            mensagem: 'Erro ao buscar pet.'
        });
    }
};

// Editar pet (o tutor não muda)
const editarPet = (req, res) => {
    try {
        const id = Number(req.params.id);
        const { nome, especie, raca, idade, porte } = req.body;

        if (!Number.isInteger(id)) {
            return res.status(400).json({
                mensagem: 'Id inválido!'
            });
        }

        if (!nome || !especie) {
            return res.status(400).json({
                mensagem: 'Informe nome e espécie do pet!'
            });
        }

        const pet = db.prepare(
            'SELECT id FROM pets WHERE id = ?'
        ).get(id);

        if (!pet) {
            return res.status(404).json({
                mensagem: 'Pet não encontrado!'
            });
        }

        db.prepare(`
            UPDATE pets
            SET nome = ?, especie = ?, raca = ?, idade = ?, porte = ?
            WHERE id = ?
        `).run(
            nome.trim(),
            especie,
            raca || null,
            idade ?? null,
            porte || null,
            id
        );

        const atualizado = db.prepare(
            'SELECT * FROM pets WHERE id = ?'
        ).get(id);

        return res.status(200).json({
            mensagem: 'Pet atualizado com sucesso!',
            pet: atualizado
        });

    } catch (erro) {
        console.error(erro);

        return res.status(500).json({
            mensagem: 'Erro ao editar pet.'
        });
    }
};

// Apagar pet
const apagarPet = (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id)) {
            return res.status(400).json({
                mensagem: 'Id inválido!'
            });
        }

        const pet = db.prepare(
            'SELECT id FROM pets WHERE id = ?'
        ).get(id);

        if (!pet) {
            return res.status(404).json({
                mensagem: 'Pet não encontrado!'
            });
        }

        // Pet com passeios não pode ser apagado
        const temPasseios = db.prepare(
            'SELECT id FROM passeios WHERE pet_id = ?'
        ).get(id);

        if (temPasseios) {
            return res.status(409).json({
                mensagem: 'Não é possível apagar: o pet possui passeios.'
            });
        }

        db.prepare('DELETE FROM pets WHERE id = ?').run(id);

        return res.status(200).json({
            mensagem: 'Pet apagado com sucesso!'
        });

    } catch (erro) {
        console.error(erro);

        return res.status(500).json({
            mensagem: 'Erro ao apagar pet.'
        });
    }
};

module.exports = {
    cadastrarPet,
    listarPets,
    buscarPet,
    editarPet,
    apagarPet
};