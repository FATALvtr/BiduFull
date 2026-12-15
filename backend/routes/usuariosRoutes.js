const express = require('express');

const router = express.Router();

const {
    cadastrarUsuario,
    listarUsuarios,
    loginUsuario,
    buscarUsuario,
    editarUsuario,
    apagarUsuario
} = require('../controllers/usuariosController');

router.post('/', cadastrarUsuario);
router.post('/login', loginUsuario);
router.get('/', listarUsuarios);
router.get('/:id', buscarUsuario);
router.put('/:id', editarUsuario);
router.delete('/:id', apagarUsuario);

module.exports = router;