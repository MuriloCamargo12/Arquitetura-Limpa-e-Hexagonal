import ColecaoUsuario from "../../../core/usuario/ColecaoUsuario";
import Usuario from "../../../core/usuario/Usuario";
import Conexao from "./Conexao";

export default class ColecaoUsuarioDB implements ColecaoUsuario {
    
    async inserir(usuario: Usuario): Promise<void> {
        await Conexao.table('usuarios').insert(usuario);
    }

    buscarPorEmail(email: string): Promise<Usuario | null> {
        return Conexao.table('usuarios').where('email', email).first();
    }
}