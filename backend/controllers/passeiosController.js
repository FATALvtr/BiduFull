const db = require('../database/database');

// Solicitar passeio
const solicitarPasseio = (req, res) => {
    try {
        const {
            tutor_id,
            pet_id,
            data,
            horario,
            endereco
        } = req.body;

        if (!tutor_id || !pet_id || !data || !horario || !endereco) {
            return res.status(400).json({
                mensagem: 'Preencha todos os campos obrigatórios!'
            });
        }

        const pet = db.prepare(`
            SELECT id FROM pets
            WHERE id = ? AND usuario_id = ?
        `).get(pet_id, tutor_id);

        if (!pet) {
            return res.status(404).json({
                mensagem: 'Pet não encontrado para este tutor!'
            });
        }

        const resultado = db.prepare(`
            INSERT INTO passeios
            (tutor_id, pet_id, data, horario, endereco)
            VALUES (?, ?, ?, ?, ?)
        `).run(tutor_id, pet_id, data, horario, endereco);

        return res.status(201).json({
            mensagem: 'Passeio solicitado com sucesso!',
            id: resultado.lastInsertRowid
        });

    } catch (erro) {
        console.error(erro);
        return res.status(500).json({
            mensagem: 'Erro ao solicitar passeio.'
        });
    }
};

// Listar passeios
const listarPasseios = (req, res) => {
    const passeios = db.prepare(`
        SELECT * FROM passeios
        ORDER BY id DESC
    `).all();

    return res.status(200).json(passeios);
};

// Cuidador aceita um passeio
const aceitarPasseio = (req, res) => {
    try {
        const { id } = req.params;
        const { cuidador_id } = req.body;

        if (!cuidador_id) {
            return res.status(400).json({
                mensagem: 'Informe o ID do cuidador!'
            });
        }

        const cuidador = db.prepare(`
            SELECT id FROM usuarios
            WHERE id = ? AND tipoPerfil = 'cuidador'
        `).get(cuidador_id);

        if (!cuidador) {
            return res.status(404).json({
                mensagem: 'Cuidador não encontrado!'
            });
        }

        const passeio = db.prepare(`
            SELECT id FROM passeios
            WHERE id = ? AND status = 'pendente'
        `).get(id);

        if (!passeio) {
            return res.status(404).json({
                mensagem: 'Passeio não encontrado ou já aceito!'
            });
        }

        db.prepare(`
            UPDATE passeios
            SET cuidador_id = ?, status = 'aceito'
            WHERE id = ?
        `).run(cuidador_id, id);

        return res.status(200).json({
            mensagem: 'Passeio aceito com sucesso!'
        });

    } catch (erro) {
        console.error(erro);
        return res.status(500).json({
            mensagem: 'Erro ao aceitar passeio.'
        });
    }
};

// Concluir passeio
const concluirPasseio = (req, res) => {
    try {
        const { id } = req.params;
        const { cuidador_id } = req.body;

        const resultado = db.prepare(`
            UPDATE passeios
            SET status = 'concluido'
            WHERE id = ?
            AND cuidador_id = ?
            AND status = 'aceito'
        `).run(id, cuidador_id);

        if (resultado.changes === 0) {
            return res.status(400).json({
                mensagem: 'Passeio não encontrado ou não pode ser concluído!'
            });
        }

        return res.status(200).json({
            mensagem: 'Passeio concluído com sucesso!'
        });

    } catch (erro) {
        console.error(erro);
        return res.status(500).json({
            mensagem: 'Erro ao concluir passeio.'
        });
    }
};
// Buscar passeio por id
const buscarPasseio = (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id)) {
            return res.status(400).json({
                mensagem: 'Id inválido!'
            });
        }

        const passeio = db.prepare(
            'SELECT * FROM passeios WHERE id = ?'
        ).get(id);

        if (!passeio) {
            return res.status(404).json({
                mensagem: 'Passeio não encontrado!'
            });
        }

        return res.status(200).json(passeio);

    } catch (erro) {
        console.error(erro);
        return res.status(500).json({
            mensagem: 'Erro ao buscar passeio.'
        });
    }
};

// Editar passeio (só enquanto pendente)
const editarPasseio = (req, res) => {
    try {
        const id = Number(req.params.id);
        const { data, horario, endereco } = req.body;

        if (!Number.isInteger(id)) {
            return res.status(400).json({
                mensagem: 'Id inválido!'
            });
        }

        if (!data || !horario || !endereco) {
            return res.status(400).json({
                mensagem: 'Informe data, horário e endereço!'
            });
        }

        const passeio = db.prepare(
            'SELECT id, status FROM passeios WHERE id = ?'
        ).get(id);

        if (!passeio) {
            return res.status(404).json({
                mensagem: 'Passeio não encontrado!'
            });
        }

        if (passeio.status !== 'pendente') {
            return res.status(409).json({
                mensagem: 'Só é possível editar passeios pendentes!'
            });
        }

        db.prepare(`
            UPDATE passeios
            SET data = ?, horario = ?, endereco = ?
            WHERE id = ?
        `).run(data, horario, endereco.trim(), id);

        const atualizado = db.prepare(
            'SELECT * FROM passeios WHERE id = ?'
        ).get(id);

        return res.status(200).json({
            mensagem: 'Passeio atualizado com sucesso!',
            passeio: atualizado
        });

    } catch (erro) {
        console.error(erro);
        return res.status(500).json({
            mensagem: 'Erro ao editar passeio.'
        });
    }
};

// Cancelar (apagar) passeio (só enquanto pendente)
const apagarPasseio = (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id)) {
            return res.status(400).json({
                mensagem: 'Id inválido!'
            });
        }

        const passeio = db.prepare(
            'SELECT id, status FROM passeios WHERE id = ?'
        ).get(id);

        if (!passeio) {
            return res.status(404).json({
                mensagem: 'Passeio não encontrado!'
            });
        }

        if (passeio.status !== 'pendente') {
            return res.status(409).json({
                mensagem: 'Só é possível cancelar passeios pendentes!'
            });
        }

        db.prepare('DELETE FROM passeios WHERE id = ?').run(id);

        return res.status(200).json({
            mensagem: 'Passeio cancelado com sucesso!'
        });

    } catch (erro) {
        console.error(erro);
        return res.status(500).json({
            mensagem: 'Erro ao cancelar passeio.'
        });
    }
};

module.exports = {
    solicitarPasseio,
    listarPasseios,
    buscarPasseio,
    editarPasseio,
    apagarPasseio,
    aceitarPasseio,
    concluirPasseio
};