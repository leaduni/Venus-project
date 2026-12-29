import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, act, fireEvent } from "@testing-library/react";
import { CuadernoRockie } from "@/components/learning-path/cuaderno-rockie";
import { leerAvisoRockie, origenRockie, urlCuaderno } from "@/lib/rockie";

const ROCKIE = "https://rockie.plus";

describe("contrato con Rockie", () => {
  const ventana = {};
  const leer = (data: unknown, origin = ROCKIE, source: unknown = ventana) =>
    leerAvisoRockie({ origin, source, data }, ventana, ROCKIE);

  it("arma la dirección con el código del curso, bien escapada", () => {
    const url = new URL(urlCuaderno({ codigo: "BMA01_IND", nombre: "Cálculo & Más" }, ROCKIE));
    expect(url.origin + url.pathname).toBe("https://rockie.plus/embed/cuaderno");
    expect(Object.fromEntries(url.searchParams)).toEqual({
      curso: "BMA01_IND",
      nombre: "Cálculo & Más",
      tema: "oscuro",
      idioma: "es",
    });
  });

  it("vuelve a producción si la variable falta o está mal escrita", () => {
    expect(origenRockie(undefined)).toBe(ROCKIE);
    expect(origenRockie("")).toBe(ROCKIE);
    expect(origenRockie("rockie")).toBe(ROCKIE);
    expect(origenRockie("javascript:alert(1)")).toBe(ROCKIE);
    expect(origenRockie("http://localhost:5403/x")).toBe("http://localhost:5403");
  });

  it("solo acepta avisos del origen de Rockie y de nuestro iframe", () => {
    const listo = { fuente: "rockie", v: 1, tipo: "listo", conectado: true };
    expect(leer(listo)).toEqual({ tipo: "listo", conectado: true });
    expect(leer(listo, "https://rockie.plus.evil.com")).toBeNull();
    expect(leer(listo, ROCKIE, {})).toBeNull();
  });

  it("ignora lo que no conoce", () => {
    expect(leer(null)).toBeNull();
    expect(leer("listo")).toBeNull();
    expect(leer({ fuente: "rockie", v: 2, tipo: "listo" })).toBeNull();
    expect(leer({ fuente: "rockie", v: 1, tipo: "notas", texto: "x" })).toBeNull();
    expect(leer({ fuente: "rockie", v: 1, tipo: "alto", alto: "900" })).toBeNull();
    expect(leer({ fuente: "rockie", v: 1, tipo: "alto", alto: Infinity })).toBeNull();
  });
});

describe("CuadernoRockie", () => {
  afterEach(() => vi.useRealTimers());

  function montar() {
    render(<CuadernoRockie codigo="BMA01_IND" nombre="Cálculo Diferencial" />);
    const iframe = screen.getByTitle("Cuaderno de Cálculo Diferencial en Rockie") as HTMLIFrameElement;
    const enviar = vi.spyOn(iframe.contentWindow!, "postMessage").mockImplementation(() => {});
    const avisar = (m: object, origin = ROCKIE) =>
      act(() => {
        window.dispatchEvent(
          new MessageEvent("message", {
            origin,
            source: iframe.contentWindow,
            data: { fuente: "rockie", v: 1, ...m },
          }),
        );
      });
    return { iframe, enviar, avisar };
  }

  it("al recibir «listo» manda curso, tema e idioma solo al origen de Rockie", () => {
    const { iframe, enviar, avisar } = montar();
    expect(iframe).toHaveAttribute("allow", "microphone; clipboard-write");
    avisar({ tipo: "listo", conectado: false }, "https://otro.com");
    expect(enviar).not.toHaveBeenCalled();
    avisar({ tipo: "listo", conectado: false });
    expect(enviar).toHaveBeenCalledTimes(1);
    expect(enviar).toHaveBeenCalledWith(
      {
        fuente: "venus",
        v: 1,
        tipo: "config",
        curso: "BMA01_IND",
        nombre: "Cálculo Diferencial",
        tema: "oscuro",
        idioma: "es",
      },
      ROCKIE,
    );
    expect(screen.queryByText("Abriendo tu cuaderno...")).not.toBeInTheDocument();
  });

  it("ajusta el alto, con tope", () => {
    const { iframe, avisar } = montar();
    avisar({ tipo: "alto", alto: 900 });
    expect(iframe.parentElement!.style.height).toBe("900px");
    avisar({ tipo: "alto", alto: 99999 });
    expect(iframe.parentElement!.style.height).toBe("4000px");
  });

  it("con sesión manda el alto de Venus: Rockie solo repite el que recibe", () => {
    const { iframe, avisar } = montar();
    avisar({ tipo: "alto", alto: 900 });
    avisar({ tipo: "listo", conectado: true });
    avisar({ tipo: "alto", alto: 900 });
    expect(iframe.parentElement!.style.height).toBe("");
  });

  it("con «abrir-en-grande» avisa, sin abrir una segunda pestaña", () => {
    const abrir = vi.spyOn(window, "open").mockImplementation(() => null);
    const { avisar } = montar();
    avisar({ tipo: "abrir-en-grande" });
    expect(screen.getByText("Tu cuaderno se abrió en otra pestaña.")).toBeInTheDocument();
    expect(abrir).not.toHaveBeenCalled();
    abrir.mockRestore();
  });

  it("si Rockie no responde, lo dice y deja reintentar", () => {
    vi.useFakeTimers();
    montar();
    act(() => void vi.advanceTimersByTime(15000));
    fireEvent.click(screen.getByText("Reintentar"));
    expect(screen.getByText("Abriendo tu cuaderno...")).toBeInTheDocument();
  });

  it("sin código de curso no carga Rockie", () => {
    render(<CuadernoRockie codigo={null} nombre="Curso" />);
    expect(document.querySelector("iframe")).toBeNull();
  });
});
