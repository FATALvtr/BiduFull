const express = require('express');
const router = express.Router();

const {
    solicitarPasseio,
    listarPasseios,
    aceitarPasseio,
    concluirPasseio
} = require('../controllers/passeiosController');

router.post('/', solicitarPasseio);
router.get('/', listarPasseios);
router.put('/:id/aceitar', aceitarPasseio);
router.put('/:id/concluir', concluirPasseio);


module.exports = router;