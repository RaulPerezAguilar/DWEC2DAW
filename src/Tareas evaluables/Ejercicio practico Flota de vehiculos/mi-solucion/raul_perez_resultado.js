class Vehiculo {
    #matricula;
    #kilometraje = 0;
    #tipo = "turismo";

    constructor(matricula, tipo) {
        this.#matricula = matricula;
        if (["turismo", "furgoneta", "camion"].includes(tipo)) {
            this.#tipo = tipo;
        }
    }

    get kilometraje() {
        return this.#kilometraje;
    }

    get matricula() {
        return this.#matricula;
    }

    get tipo() {
        return this.#tipo;
    }

    realizarViaje(kms) {
        if (typeof kms === "number" && kms > 0) {
            this.#kilometraje += kms;
        }
    }
}

class Flota {
    #listaVehiculos = [];

    agregarVehiculo(vehiculo) {
        for (const v of this.#listaVehiculos) {
            if (v.matricula === vehiculo.matricula) {
                return false;
            }
        }
        this.#listaVehiculos.push(vehiculo);
        return true;
    }

    obtenerResumenPorTipo() {
        let resumen = {turismo: 0, furgoneta: 0, camion: 0};
        for (const v of this.#listaVehiculos) {
            switch (v.tipo) {
                case "turismo":
                    resumen.turismo++;
                    break;
                case "furgoneta":
                    resumen.furgoneta++;
                    break;
                case "camion":
                    resumen.camion++;
                    break;
            }
        }
        return resumen;
    }

    obtenerVehiculosMasUsados(limiteKms) {
        return this.#listaVehiculos.filter(v => v.kilometraje > limiteKms);
    }
}

module.exports = {Vehiculo, Flota};
