import express from 'express';
import dotenv from 'dotenv';
import RegistrarUsuario from './core/usuario/RegistrarUsuario';
import ColecaoUsuarioDB from './adaptadores/db/knex/ColecaoUsuarioDB';
import BcryptAdapter from './adaptadores/auth/BcryptAdapter';
import RegistrarUsuarioController from './controllers/RegistrarUsuarioController';
import LoginUsuario from './core/usuario/LoginUsuario';
import LoginUsuarioController from './controllers/LoginUsuarioController';
import JwtAdapter from './adaptadores/auth/JwtAdapter';
import SalvarTransacao from './core/transacao/SalvarTransacao';
import SalvarTransacaoController from './controllers/SalvarTransacaoController';
import UsuarioMiddleware from './controllers/UsuarioMiddleware';
import ColecaoTransacaoDB from './adaptadores/db/knex/ColecaoTransacaoDB';
import ExtratoMensal from './core/transacao/ExtratoMensal';
import ExtratoMensalController from './controllers/ExtratoMensalController';

dotenv.config();

const port = process.env.PORT || 3001;

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ------------------------------ rotas abertas ------------------------------

const provedorToken = new JwtAdapter(process.env.JWT_SECRET!);
const colecaoUsuario = new ColecaoUsuarioDB();
const provedorCriptografia = new BcryptAdapter()

const registrarUsuario = new RegistrarUsuario(colecaoUsuario, provedorCriptografia);
const loginUsuario = new LoginUsuario(colecaoUsuario, provedorCriptografia, provedorToken);

new LoginUsuarioController(app, loginUsuario);
new RegistrarUsuarioController(app, registrarUsuario);

// ------------------------------ rotas protegidas ------------------------------

const usuarioMiddleware = UsuarioMiddleware(colecaoUsuario, provedorToken);

const colecaoTransacao = new ColecaoTransacaoDB();
const salvarTransacao = new SalvarTransacao(colecaoTransacao);
new SalvarTransacaoController(app, salvarTransacao, usuarioMiddleware);


const extratoMensal = new ExtratoMensal(colecaoTransacao);
new ExtratoMensalController(app, extratoMensal, usuarioMiddleware);


app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
});

export default app;