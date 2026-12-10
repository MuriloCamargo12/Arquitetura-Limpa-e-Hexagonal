import ColecaoUsuario from "../../src/core/usuario/ColecaoUsuario";
import Usuario from "../../src/core/usuario/Usuario";

export class UsuarioEmMemoria implements ColecaoUsuario {
    private itens: any[] = [];
    
    async inserir(item: Usuario): Promise<void> {
        this.itens.push(item);
    }

    buscarPorEmail(email: string): Promise<Usuario | null> {
        const usuario = this.itens.find(usuario => usuario.email === email);

        return usuario ?? null;
    }
}