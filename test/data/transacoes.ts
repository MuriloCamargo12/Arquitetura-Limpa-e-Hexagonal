import Transacao from "../../src/core/transacao/Transacao";

const transacaoRef = {
    descricao: 'conta de luz',
    valor: -100,
    vencimento: new Date(),
    idUsuario: '4be1f4e0-368d-45cc-b8a7-46b30e0ba84c',

}

export default {
    semId: transacaoRef,
    lista: [
        {...transacaoRef, valor: 5000, descricao: 'salario'},
        {...transacaoRef, valor: -450, descricao: 'conta de luz'},
        {...transacaoRef, valor: -100, descricao: 'conta de agua'},
        {...transacaoRef, valor: -250, descricao: 'conta de internet'},
    ]
}