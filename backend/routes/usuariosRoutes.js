
const express = require('express');

const router = express.Router();

const {
    cadastrarUsuario,
    listarUsuarios
} = require('../controllers/usuariosController');

router.post('/', cadastrarUsuario);
router.get('/', listarUsuarios);

module.exports = router;
