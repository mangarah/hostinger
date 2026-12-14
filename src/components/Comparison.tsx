import type { CompareCategory } from "@/data/content";

export function Comparison({ category }: { category: CompareCategory }) {
  return (
    <section
      id="perbandingan"
      aria-labelledby="perbandingan-judul"
      className="mx-auto max-w-[1200px] px-5 pb-14 lg:pb-20"
    >
      <h2 id="perbandingan-judul" className="sr-only">
        Perbandingan paket {category.label}
      </h2>
      <div className="overflow-x-auto rounded-[20px] border border-line">
        <table className="w-full min-w-[720px] border-collapse text-left text-sm">
          <thead className="bg-white/5 text-muted">
            <tr>
              <th scope="col" className="px-4 py-3 font-medium">
                Paket
              </th>
              <th scope="col" className="px-4 py-3 font-medium">
                Harga
              </th>
              <th scope="col" className="px-4 py-3 font-medium">
                Kuota
              </th>
              <th scope="col" className="px-4 py-3 font-medium">
                Fitur utama
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {category.rows.map((row) => (
              <tr key={row.name}>
                <th
                  scope="row"
                  className="sticky left-0 bg-surface px-4 py-3 font-semibold"
                >
                  {row.name}
                </th>
                <td className="px-4 py-3">{row.price}</td>
                <td className="px-4 py-3 text-muted">{row.quota}</td>
                <td className="px-4 py-3 text-muted">{row.feature}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
