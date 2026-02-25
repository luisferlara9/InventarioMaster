/**
 * Formatea un número al formato colombiano con puntos como separadores de miles
 * Ejemplo: 37500000 -> 37.500.000
 * @param value - Número a formatear
 * @param decimals - Número de decimales (por defecto 0)
 * @returns String formateado
 */
export const formatCurrency = (value: number, decimals: number = 0): string => {
  if (value === null || value === undefined || isNaN(value)) {
    return '0';
  }

  // Redondear al número de decimales especificado
  const rounded = decimals > 0 ? value.toFixed(decimals) : Math.round(value).toString();
  
  // Separar parte entera y decimal
  const [integerPart, decimalPart] = rounded.toString().split('.');
  
  // Formatear parte entera con puntos
  const formattedInteger = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  
  // Retornar con o sin decimales
  return decimals > 0 && decimalPart 
    ? `${formattedInteger},${decimalPart}` 
    : formattedInteger;
};

/**
 * Formatea un número como moneda colombiana (COP)
 * Ejemplo: 37500000 -> $37.500.000
 * @param value - Número a formatear
 * @param decimals - Número de decimales (por defecto 0)
 * @returns String formateado con símbolo de peso
 */
export const formatCOP = (value: number, decimals: number = 0): string => {
  return `$${formatCurrency(value, decimals)}`;
};

/**
 * Formatea un número simple sin símbolo de moneda
 * Ejemplo: 1500 -> 1.500
 * @param value - Número a formatear
 * @returns String formateado
 */
export const formatNumber = (value: number): string => {
  return formatCurrency(value, 0);
};
