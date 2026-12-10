import SalvarTransacao from "../core/transacao/SalvarTransacao";
import { Express, Request, Response } from "express";
import UsuarioMiddleware from "./UsuarioMiddleware";
import Transacao from "../core/transacao/Transacao";
import Usuario from "../core/usuario/Usuario";

export default class SalvarTransacaoController {
    constructor(
        private servidor: Express,
        private casoDeUso: SalvarTransacao,
        ...middlewares: any[]
    ) {

        const fn = async (req: Request, res: Response) => {
            try{
                const transacao: Transacao = {
                    descricao: req.body.descricao,
                    valor: +req.body.valor,
                    vencimento: new Date(req.body.vencimento),
                    idUsuario: req.body.idUsuario
                }
                const salva = await casoDeUso.executar({
                    transacao: transacao,
                    id: req.params.id as string,
                    idUsuario: (req as any).usuario as Usuario,
                })
                res.status(200).json(salva);
            } catch (error) {
                res.status(400).json(error);
            }
        }

        servidor.post('/transacao', middlewares, fn);
        servidor.post('/transacao/:id', middlewares, fn);
    }
}