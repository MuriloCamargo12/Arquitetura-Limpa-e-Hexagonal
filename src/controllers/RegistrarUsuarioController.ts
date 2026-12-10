import RegistrarUsuario from "../core/usuario/RegistrarUsuario";
import { Express } from "express";

export default class RegistrarUsuarioController {
    constructor(
        private servidor: Express,
        private casoDeUso: RegistrarUsuario
    ) {
        servidor.post('/registrar', async (req, res) => {
            try{
                await casoDeUso.executar({
                    nome: req.body.nome,
                    email: req.body.email,
                    senha: req.body.senha
                })
                res.status(201).json({ message: 'Usuário registrado com sucesso' });
            } catch (error) {
                res.status(400).json({ message: 'Erro ao registrar usuário' });
            }
        })
    }
}