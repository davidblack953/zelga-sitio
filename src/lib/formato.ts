const fmt = new Intl.NumberFormat('es-SV', { style: 'currency', currency: 'USD' });
export const money = (n: number) => fmt.format(n);
