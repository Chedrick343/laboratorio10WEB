function PaginaPrincipal(){
    return (
        <section>
            <section>

                <select name="tipoCarga" id=""></select>
                <select name="tamañoPagina" id=""></select>
                <select name="ordenamientoName" id=""></select>
                <select name="ordenamientoPrecio" id=""></select>

            </section>
            <section className="seccionProductos">

            </section>
            <section className="seccionBotonesPaginacion">
                <button>Anterior</button>
                <p>Aqui va num pagina</p>
                <button>Siguiente</button>
            </section>
        </section>
        
    );

}
export default PaginaPrincipal;