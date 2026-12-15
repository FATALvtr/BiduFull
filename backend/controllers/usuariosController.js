
const db = require('../database/database');
const bcrypt = require('bcryptjs');

// Cadastrar usuário
const cadastrarUsuario = async (req, res) => {
    try {
        const { nome, email, senha, tipoPerfil } = req.body;

        // Validar campos
        if (!nome || !email || !senha || !tipoPerfil) {
            return res.status(400).json({
                mensagem: 'Preencha todos os campos!'
            });
        }

        if (!['tutor', 'cuidador'].includes(tipoPerfil)) {
            return res.status(400).json({
                mensagem: 'Perfil inválido!'
            });
        }

        if (senha.length < 8) {
            return res.status(400).json({
                mensagem: 'A senha precisa ter pelo menos 8 caracteres!'
            });
        }

        const emailFormatado = email.trim().toLowerCase();

        // Verificar e-mail existente
        const existente = db.prepare(
            'SELECT id FROM usuarios WHERE email = ?'
        ).get(emailFormatado);

        if (existente) {
            return res.status(409).json({
                mensagem: 'E-mail já cadastrado!'
            });
        }

        // Proteger senha
        const senhaHash = await bcrypt.hash(senha, 10);

        // Salvar usuário
        const resultado = db.prepare(`
            INSERT INTO usuarios (nome, email, senha, tipoPerfil)
            VALUES (?, ?, ?, ?)
        `).run(nome.trim(), emailFormatado, senhaHash, tipoPerfil);

        return res.status(201).json({
            mensagem: 'Usuário cadastrado com sucesso!',
            usuario: {
                id: resultado.lastInsertRowid,
                nome: nome.trim(),
                email: emailFormatado,
                tipoPerfil
            }
        });

    } catch (erro) {
        console.error(erro);

        return res.status(500).json({
            mensagem: 'Erro interno ao cadastrar usuário.'
        });
    }
};

// Listar usuários
const listarUsuarios = (req, res) => {
    try {
        const usuarios = db.prepare(`
            SELECT id, nome, email, tipoPerfil
            FROM usuarios
        `).all();

        return res.status(200).json(usuarios);

    } catch (erro) {
        console.error(erro);

        return res.status(500).json({
            mensagem: 'Erro ao listar usuários.'
        });
    }
};

module.exports = {
    cadastrarUsuario,
    listarUsuarios
};
