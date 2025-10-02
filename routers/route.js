const express              = require('express');
const controllerPessoa     = require('../controllers/controllerPessoa');
const controllerRelatorio  = require('../controllers/controllerRelatorio');
const controllerFrequencia = require('../controllers/controllerFrequencia');
const multer               = require('multer');
const route                = express.Router();
const path                 = require('path');
module.exports             = route;

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, "public/uploads/")
    },
    filename: (req, file, cb) => {
        var now = new Date();
        var data = now.getFullYear() + '-' + 
            ("0" + (now.getMonth() + 1)).slice(-2) + '-' + 
            ("0" + (now.getDate())).slice(-2) + '_' +
            ("0" + now.getHours()).slice(-2) + 
            ("0" + now.getMinutes()).slice(-2) + 
            ("0" + now.getSeconds()).slice(-2);
        file.originalname = Buffer.from(file.originalname, 'latin1').toString('utf-8');
        cb(null,file.originalname+'_'+data+path.extname(file.originalname));
    },
})

const upload = multer({
    storage:storage,
    limits: {fileSize:52428800},//50mb
    fileFilter: function(req, file, cb) {
        checkFileType(file, cb);
    }
}).single('arquivoXLS');

// Verifica o Tipo do Arquivo
function checkFileType(file, cb) {
    const filetypes = /xls|xlsx|csv/;
    const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = filetypes.test(file.mimetype);

    if (extname) {
        return cb(null, true);
    } else {
        cb('É permitido somente arquivos (xls, xlsx, csv)');
    }
}

route.get("/home", function(req,res){
    res.render('home');
    req.session.mensagem_usuario = '';
});
route.get("/logout", controllerPessoa.getLogout);

//Controller Pessoa
//Pessoa - Login e Recuperação de Senha
route.get("/"      , controllerPessoa.getLogin);
route.post("/login", controllerPessoa.postLogin);
//Pessoa - CRUD
route.get("/pessoaCreate"    , controllerPessoa.getCreate);
route.post("/pessoaCreate"   , controllerPessoa.postCreate);
route.get("/pessoaList"      , controllerPessoa.getList);
route.get("/pessoaEdit/:id"  , controllerPessoa.getEdit);
route.post("/pessoaEdit"     , controllerPessoa.postEdit);
route.get("/pessoaDelete/:id", controllerPessoa.getDelete);
//Participante - CRUD
route.get("/participanteCreate"     , controllerPessoa.getParticipante);
route.post("/participanteCreate"    , controllerPessoa.postParticipanteCreate);
route.get("/participanteProcura"    , controllerPessoa.getParticipanteProcurar);
route.post("/participanteRelacionar", controllerPessoa.postParticipanteRelacionar);

//Controller Frequencia
//Frequencia-CRUD
route.get("/frequencia"       , controllerFrequencia.getFrequencia);
route.post("/frequenciaCreate", controllerFrequencia.postFrequencia);

//Controller Relatório
//Relatório-CRUD
route.get("/relatorio" , controllerRelatorio.getRelatorio);

//Adiciona Arquivo
route.post('/add_new', (req, res) => {
    upload(req,res, (err)=>{
        req.session.mensagem_usuario = '';
        if (err) {
            req.session.mensagem_usuario = err;
            console.log(err);
        }else{
            if (req.file == undefined) {
                req.session.mensagem_usuario = 'Nenhum arquivo disponível'; 
                console.log("Nenhum arquivo disponível");
            }else {
                req.session.mensagem_usuario = 'Arquivo carregado com sucesso'; 
                console.log("Arquivo carregado com sucesso");
            }
        }
        res.redirect('/home');
    });
});