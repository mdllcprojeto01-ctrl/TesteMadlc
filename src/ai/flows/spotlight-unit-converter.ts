'use server';

/**
 * @fileOverview A Genkit flow for performing intelligent unit conversions from natural language queries.
 *
 * - intelligentUnitConversion - A function that handles natural language unit conversion.
 * - IntelligentUnitConversionInput - The input type for the intelligentUnitConversion function.
 * - IntelligentUnitConversionOutput - The return type for the intelligentUnitConversion function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const IntelligentUnitConversionInputSchema = z.string().describe('Natural language query for unit conversion (e.g., "5 miles to km", "2 cups to ml").');
export type IntelligentUnitConversionInput = z.infer<typeof IntelligentUnitConversionInputSchema>;

const IntelligentUnitConversionOutputSchema = z.object({
  result: z.string().describe('The calculated unit conversion result, or an error message if conversion failed.'),
});
export type IntelligentUnitConversionOutput = z.infer<typeof IntelligentUnitConversionOutputSchema>;

// --- Unit Conversion Logic (Tool) ---

type UnitGroup = 'length' | 'volume' | 'weight' | 'temperature' | 'area' | 'time' | 'data';

interface UnitInfo {
  group: UnitGroup;
  toBase: (value: number) => number; // Function to convert to a common base unit (e.g., meters, liters, kg, Celsius, sq_meters)
  fromBase: (value: number) => number; // Function to convert from base unit
  aliases: string[]; // Common names for the unit
  baseUnitName: string; // The canonical name for display
}

const unitRegistry: Record<string, UnitInfo> = {
  // Length (base: meter)
  'meter': { group: 'length', toBase: (v) => v, fromBase: (v) => v, aliases: ['meter', 'meters', 'm'], baseUnitName: 'meters' },
  'kilometer': { group: 'length', toBase: (v) => v * 1000, fromBase: (v) => v / 1000, aliases: ['kilometer', 'kilometers', 'km'], baseUnitName: 'kilometers' },
  'mile': { group: 'length', toBase: (v) => v * 1609.344, fromBase: (v) => v / 1609.344, aliases: ['mile', 'miles'], baseUnitName: 'miles' },
  'foot': { group: 'length', toBase: (v) => v * 0.3048, fromBase: (v) => v / 0.3048, aliases: ['foot', 'feet', 'ft'], baseUnitName: 'feet' },
  'inch': { group: 'length', toBase: (v) => v * 0.0254, fromBase: (v) => v / 0.0254, aliases: ['inch', 'inches', 'in'], baseUnitName: 'inches' },
  'centimeter': { group: 'length', toBase: (v) => v * 0.01, fromBase: (v) => v / 0.01, aliases: ['centimeter', 'centimeters', 'cm'], baseUnitName: 'centimeters' },
  'millimeter': { group: 'length', toBase: (v) => v * 0.001, fromBase: (v) => v / 0.001, aliases: ['millimeter', 'millimeters', 'mm'], baseUnitName: 'millimeters' },
  'yard': { group: 'length', toBase: (v) => v * 0.9144, fromBase: (v) => v / 0.9144, aliases: ['yard', 'yards', 'yd'], baseUnitName: 'yards' },

  // Volume (base: liter)
  'liter': { group: 'volume', toBase: (v) => v, fromBase: (v) => v, aliases: ['liter', 'liters', 'l'], baseUnitName: 'liters' },
  'milliliter': { group: 'volume', toBase: (v) => v / 1000, fromBase: (v) => v * 1000, aliases: ['milliliter', 'milliliters', 'ml'], baseUnitName: 'milliliters' },
  'cup': { group: 'volume', toBase: (v) => v * 0.2365882365, fromBase: (v) => v / 0.2365882365, aliases: ['cup', 'cups'], baseUnitName: 'cups' },
  'gallon': { group: 'volume', toBase: (v) => v * 3.785411784, fromBase: (v) => v / 3.785411784, aliases: ['gallon', 'gallons', 'gal'], baseUnitName: 'gallons' },
  'pint': { group: 'volume', toBase: (v) => v * 0.473176, fromBase: (v) => v / 0.473176, aliases: ['pint', 'pints', 'pt'], baseUnitName: 'pints' },
  'quart': { group: 'volume', toBase: (v) => v * 0.946353, fromBase: (v) => v / 0.946353, aliases: ['quart', 'quarts', 'qt'], baseUnitName: 'quarts' },
  'tablespoon': { group: 'volume', toBase: (v) => v * 0.0000147868, fromBase: (v) => v / 0.0000147868, aliases: ['tablespoon', 'tablespoons', 'tbsp'], baseUnitName: 'tablespoons' },
  'teaspoon': { group: 'volume', toBase: (v) => v * 0.00000492892, fromBase: (v) => v / 0.00000492892, aliases: ['teaspoon', 'teaspoons', 'tsp'], baseUnitName: 'teaspoons' },

  // Weight (Mass) (base: kilogram)
  'kilogram': { group: 'weight', toBase: (v) => v, fromBase: (v) => v, aliases: ['kilogram', 'kilograms', 'kg'], baseUnitName: 'kilograms' },
  'gram': { group: 'weight', toBase: (v) => v / 1000, fromBase: (v) => v * 1000, aliases: ['gram', 'grams', 'g'], baseUnitName: 'grams' },
  'pound': { group: 'weight', toBase: (v) => v * 0.45359237, fromBase: (v) => v / 0.45359237, aliases: ['pound', 'pounds', 'lbs'], baseUnitName: 'pounds' },
  'ounce': { group: 'weight', toBase: (v) => v * 0.0283495, fromBase: (v) => v / 0.0283495, aliases: ['ounce', 'ounces', 'oz'], baseUnitName: 'ounces' },
  'ton': { group: 'weight', toBase: (v) => v * 907.185, fromBase: (v) => v / 907.185, aliases: ['ton', 'tons'], baseUnitName: 'tons' }, // US short ton

  // Temperature (base: Celsius equivalent for linear conversions; specific formulas)
  'celsius': { group: 'temperature', toBase: (v) => v, fromBase: (v) => v, aliases: ['celsius', 'c', 'degree celsius'], baseUnitName: 'celsius' },
  'fahrenheit': { group: 'temperature', toBase: (v) => (v - 32) * 5 / 9, fromBase: (v) => (v * 9 / 5) + 32, aliases: ['fahrenheit', 'f', 'degree fahrenheit'], baseUnitName: 'fahrenheit' },
  'kelvin': { group: 'temperature', toBase: (v) => v - 273.15, fromBase: (v) => v + 273.15, aliases: ['kelvin', 'k'], baseUnitName: 'kelvin' },

  // Area (base: square meter)
  'square meter': { group: 'area', toBase: (v) => v, fromBase: (v) => v, aliases: ['square meter', 'sq meter', 'm2'], baseUnitName: 'square meters' },
  'square kilometer': { group: 'area', toBase: (v) => v * 1_000_000, fromBase: (v) => v / 1_000_000, aliases: ['square kilometer', 'sq km', 'km2'], baseUnitName: 'square kilometers' },
  'square mile': { group: 'area', toBase: (v) => v * 2_589_988.11, fromBase: (v) => v / 2_589_988.11, aliases: ['square mile', 'sq mile', 'mile2'], baseUnitName: 'square miles' },
  'acre': { group: 'area', toBase: (v) => v * 4046.85642, fromBase: (v) => v / 4046.85642, aliases: ['acre', 'acres'], baseUnitName: 'acres' },
  'hectare': { group: 'area', toBase: (v) => v * 10_000, fromBase: (v) => v / 10_000, aliases: ['hectare', 'hectares'], baseUnitName: 'hectares' },

  // Time (base: second)
  'second': { group: 'time', toBase: (v) => v, fromBase: (v) => v, aliases: ['second', 'seconds', 's'], baseUnitName: 'seconds' },
  'minute': { group: 'time', toBase: (v) => v * 60, fromBase: (v) => v / 60, aliases: ['minute', 'minutes', 'min'], baseUnitName: 'minutes' },
  'hour': { group: 'time', toBase: (v) => v * 3600, fromBase: (v) => v / 3600, aliases: ['hour', 'hours', 'hr'], baseUnitName: 'hours' },
  'day': { group: 'time', toBase: (v) => v * 86400, fromBase: (v) => v / 86400, aliases: ['day', 'days'], baseUnitName: 'days' },
  'week': { group: 'time', toBase: (v) => v * 604800, fromBase: (v) => v / 604800, aliases: ['week', 'weeks'], baseUnitName: 'weeks' },
  'year': { group: 'time', toBase: (v) => v * 31536000, fromBase: (v) => v / 31536000, aliases: ['year', 'years'], baseUnitName: 'years' },

  // Data (base: byte)
  'byte': { group: 'data', toBase: (v) => v, fromBase: (v) => v, aliases: ['byte', 'bytes', 'b'], baseUnitName: 'bytes' },
  'kilobyte': { group: 'data', toBase: (v) => v * 1000, fromBase: (v) => v / 1000, aliases: ['kilobyte', 'kb'], baseUnitName: 'kilobytes' },
  'megabyte': { group: 'data', toBase: (v) => v * 1_000_000, fromBase: (v) => v / 1_000_000, aliases: ['megabyte', 'mb'], baseUnitName: 'megabytes' },
  'gigabyte': { group: 'data', toBase: (v) => v * 1_000_000_000, fromBase: (v) => v / 1_000_000_000, aliases: ['gigabyte', 'gb'], baseUnitName: 'gigabytes' },
  'terabyte': { group: 'data', toBase: (v) => v * 1_000_000_000_000, fromBase: (v) => v / 1_000_000_000_000, aliases: ['terabyte', 'tb'], baseUnitName: 'terabytes' },
};


function findUnitInfo(unitName: string): UnitInfo | undefined {
  const lowerUnit = unitName.toLowerCase();
  for (const key in unitRegistry) {
    if (unitRegistry[key].aliases.includes(lowerUnit) || key === lowerUnit) {
      return unitRegistry[key];
    }
  }
  return undefined;
}


const convertUnitsTool = ai.defineTool(
  {
    name: 'convertUnits',
    description: 'Converts a numerical value from a source unit to a target unit. Supports various categories like length, volume, weight, temperature, area, time, and data storage. Provide precise unit names for best results (e.g., "meters", "kilometers", "cups", "ml", "celsius", "fahrenheit").',
    inputSchema: z.object({
      value: z.number().describe('The numerical value to convert.'),
      sourceUnit: z.string().describe('The unit to convert from (e.g., "miles", "cups", "celsius").'),
      targetUnit: z.string().describe('The unit to convert to (e.g., "km", "ml", "fahrenheit").'),
    }),
    outputSchema: z.object({
      convertedValue: z.number().optional(),
      targetUnit: z.string().optional(),
      originalValue: z.number(),
      originalUnit: z.string(),
      errorMessage: z.string().optional(),
    }),
  },
  async ({ value, sourceUnit, targetUnit }) => {
    const sourceInfo = findUnitInfo(sourceUnit);
    const targetInfo = findUnitInfo(targetUnit);

    if (!sourceInfo) {
      return {
        originalValue: value,
        originalUnit: sourceUnit,
        errorMessage: `Unknown or unsupported source unit: '${sourceUnit}'.`,
      };
    }
    if (!targetInfo) {
      return {
        originalValue: value,
        originalUnit: sourceInfo.baseUnitName,
        errorMessage: `Unknown or unsupported target unit: '${targetUnit}'.`,
      };
    }

    if (sourceInfo.group !== targetInfo.group) {
      // Special handling for temperature as it's not a direct linear conversion to/from a common base like others
      if (sourceInfo.group === 'temperature' && targetInfo.group === 'temperature') {
         let valueInBaseTemperature: number; // Base will be Celsius for intermediate calculation
         if (sourceInfo.baseUnitName === 'celsius') {
           valueInBaseTemperature = value;
         } else {
           valueInBaseTemperature = sourceInfo.toBase(value);
         }
         const convertedValue = targetInfo.fromBase(valueInBaseTemperature);
         return {
           originalValue: value,
           originalUnit: sourceInfo.baseUnitName,
           convertedValue,
           targetUnit: targetInfo.baseUnitName,
         };
      } else {
        return {
          originalValue: value,
          originalUnit: sourceInfo.baseUnitName,
          targetUnit: targetInfo.baseUnitName,
          errorMessage: `Cannot convert between different unit groups: '${sourceInfo.group}' and '${targetInfo.group}'.`,
        };
      }
    }


    // For other unit groups (length, volume, weight, area, time, data)
    const baseValue = sourceInfo.toBase(value);
    const convertedValue = targetInfo.fromBase(baseValue);

    return {
      originalValue: value,
      originalUnit: sourceInfo.baseUnitName,
      convertedValue,
      targetUnit: targetInfo.baseUnitName,
    };
  }
);


export async function intelligentUnitConversion(
  input: IntelligentUnitConversionInput
): Promise<IntelligentUnitConversionOutput> {
  return intelligentUnitConversionFlow(input);
}

const intelligentUnitConversionFlow = ai.defineFlow(
  {
    name: 'intelligentUnitConversionFlow',
    inputSchema: IntelligentUnitConversionInputSchema,
    outputSchema: IntelligentUnitConversionOutputSchema,
  },
  async (input) => {
    const response = await ai.generate({
      model: 'googleai/gemini-1.5-flash', // Using a fast model for parsing and tool calling
      tools: [convertUnitsTool], // Make the unit conversion tool available to the LLM
      prompt: `You are an intelligent unit conversion assistant.
The user will provide a natural language query for unit conversion.
Your task is to:
1. Extract the numerical value, the source unit, and the target unit from the user's query.
2. Call the 'convertUnits' tool with these identified parameters.
3. If you cannot identify all necessary parameters (value, source unit, target unit), or if the query is not a unit conversion request, respond with a helpful text message explaining what you can do.

Examples:
- User query: "convert 10 miles to kilometers"
  Call: convertUnits(value=10, sourceUnit="miles", targetUnit="kilometers")
- User query: "how many ml are in 2 cups?"
  Call: convertUnits(value=2, sourceUnit="cups", targetUnit="ml")
- User query: "what is 68 fahrenheit in celsius?"
  Call: convertUnits(value=68, sourceUnit="fahrenheit", targetUnit="celsius")
- User query: "convert 5 kg to lbs"
  Call: convertUnits(value=5, sourceUnit="kg", targetUnit="lbs")
- User query: "convert 1 hour to minutes"
  Call: convertUnits(value=1, sourceUnit="hour", targetUnit="minutes")
- User query: "convert 10 gigabytes to megabytes"
  Call: convertUnits(value=10, sourceUnit="gigabytes", targetUnit="megabytes")
- User query: "what is 10 meters in feet?"
  Call: convertUnits(value=10, sourceUnit="meters", targetUnit="feet")
- User query: "how many square meters in 1 acre?"
  Call: convertUnits(value=1, sourceUnit="acre", targetUnit="square meters")

User query: "${input}"`, // Pass the user's natural language input
    });

    // Genkit automatically executes the tool if the model proposes a tool call.
    // The `response.toolResults` array will contain the output of executed tools.
    if (response.toolResults && response.toolResults.length > 0) {
      const toolOutput = response.toolResults[0].output as z.infer<typeof convertUnitsTool.outputSchema>;

      if (toolOutput.errorMessage) {
        return { result: `Error: ${toolOutput.errorMessage}` };
      } else if (toolOutput.convertedValue !== undefined && !isNaN(toolOutput.convertedValue)) {
        return { result: `${toolOutput.originalValue} ${toolOutput.originalUnit} is approximately ${toolOutput.convertedValue.toFixed(2)} ${toolOutput.targetUnit}.` };
      }
    }

    // If the model did not make a tool call, or if the tool call failed and returned an error,
    // or if the model simply responded with text (e.g., if it couldn't understand the request).
    if (response.text()) {
      return { result: response.text() };
    }

    // Fallback message if no tool result and no text response was produced.
    return { result: 'I could not process your unit conversion request. Please try again with a clear query like "5 miles to km" or "2 cups to ml".' };
  }
)