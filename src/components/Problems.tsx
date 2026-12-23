const problems = [
  {
    title: 'Paradas de planta por vibración',
    desc: 'Un equipo fuera de servicio detiene la producción. Respondemos rápido.',
  },
  {
    title: 'Fallas repetitivas en equipos rotativos',
    desc: 'Si el equipo falla seguido, hay un problema de raíz. Lo reparamos de fondo.',
  },
  {
    title: 'Desgaste prematuro de rodamientos y ejes',
    desc: 'Rodamientos, ejes y sellos que no duran. Lo corregimos en el origen.',
  },
  {
    title: 'Pérdida de eficiencia por vibraciones mecánicas',
    desc: 'Vibraciones, ruidos, consumo elevado. Balanceamos y controlamos antes de que escale.',
  },
];

const Problems = () => {
  return (
    <section style={{ background: 'var(--ink-50)' }} className="border-y border-ink-200" aria-label="Problemas que resolvemos">
      <div className="wrap">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
          {problems.map((p, i) => (
            <div
              key={p.title}
              className={`py-8 sm:pr-6 lg:pr-8 ${
                // the column on the left edge lines up with the section headings
                i === 0 ? '' : i % 2 === 0 ? 'lg:pl-8' : 'sm:pl-6 lg:pl-8'
              } ${
                i < problems.length - 1 ? 'border-b lg:border-b-0 lg:border-r border-ink-200' : ''
              } ${i % 2 === 0 && i < problems.length - 1 ? 'sm:border-r' : ''} ${i === 2 ? 'sm:border-b-0' : ''}`}
            >
              <div
                className="w-6 h-0.5 mb-4"
                style={{ background: 'var(--accent)' }}
              />
              <h3 className="h3 text-navy-900">{p.title}</h3>
              <p className="text-sm text-ink-500 mt-2 leading-relaxed">{p.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Problems;
