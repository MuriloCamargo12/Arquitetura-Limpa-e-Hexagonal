import { NextFunction, Request, Response } from "express";
import ColecaoUsuarioDB from "../adaptadores/db/knex/ColecaoUsuarioDB";
import ProvedorToken from "../core/shared/ProvedorToken";
import Usuario from "../core/usuario/Usuario";

export default function UsuarioMiddleware(
    colecao: ColecaoUsuarioDB,
    provedorToken: ProvedorToken
) {
    return async (req: Request, res: Response, next: NextFunction) => {
        const acessoNegado = () => res.status(403).send('Token não encontrado')
        try {
            const token = req.headers.authorization?.replace('Bearer ', '');
    
            if(!token) {
                acessoNegado()
                return;
            }
    
            const usuarioToken = provedorToken.validar(token) as Usuario;
            const usuario = await colecao.buscarPorEmail(usuarioToken.email);
    
            if(!usuario) {
                acessoNegado()
                return;
            }
    
            (req as any).usuario = usuario;
    
            next();
            
        } catch (error) {
            acessoNegado()
        }
    }
}