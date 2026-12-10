import Transacao from "./Transacao";

export default interface ColecaoTransacao {
    adicionar(transacao: Transacao): Promise<void>;
    atualizar(transacao: Transacao): Promise<void>;
    buscarPorId(idUsuario: string, id: string): Promise<Transacao | null>;
    buscarPorMes(idUsuario: string, mes: number, ano: number): Promise<Transacao[]>;
}