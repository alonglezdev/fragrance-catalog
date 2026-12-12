using System.Globalization;
using System.Text;
using System.Text.RegularExpressions;

namespace FragranceCatalog.Domain.Products;

/// <summary>
/// Reads the olfactory family and notes out of a supplier description. The supplier writes them as labeled fields
/// ("Familia olfativa:", "Notas de salida:", "Nota de corazón:", a bare "Fondo:" under "Notas olfativas:"), one per line,
/// joined with "•" or several in one line, sometimes followed by an explanation ("..., que aportan frescura") or cut off
/// with "...". Notes are separated by commas, and "y" only separates the last two of a list that has commas ("Mango, coco
/// y maracuyá"); without commas it is part of one note ("Acorde de pistache salado y cremoso"). Labels are matched ignoring case and accents. Calculated on every read, never stored, like
/// <see cref="ProductDisplayName"/>.
/// </summary>
public static partial class ProductFragranceNotes
{
    private const char Bullet = '•';
    private const char LineBreak = '\n';
    private const string LineSeparator = "\n";

    private static readonly char[] SegmentBreaks = ['\n', '\r', Bullet];
    private static readonly char[] TrailingPunctuation = ['.', ';', ',', '<', '>', ' '];

    /// <summary>
    /// Splits the description into family, notes and the rest of the text. The rest loses the fields that were read,
    /// the "Detalles del producto:" heading and headings left empty ("Notas olfativas:"); every other line stays.
    /// </summary>
    /// <param name="description">Description as imported from the supplier.</param>
    /// <returns>The notes, or empty fields and <paramref name="description"/> unchanged when it states no family or note.</returns>
    public static FragranceNotes Of(string description)
    {
        ArgumentNullException.ThrowIfNull(description);

        var fields = FindFields(description);
        var notes = new FragranceNotes(
            fields.Where(field => field.Kind == FieldKind.Family).Select(field => FamilyOf(field.Value)).FirstOrDefault(family => family is not null),
            FirstNotesOf(fields, FieldKind.TopNotes),
            FirstNotesOf(fields, FieldKind.HeartNotes),
            FirstNotesOf(fields, FieldKind.BaseNotes),
            CleanDescription(RemoveFields(description, fields)));

        return notes.HasAny ? notes : new FragranceNotes(null, [], [], [], description);
    }

    /// <summary>
    /// Key that compares two families as the same one although the supplier writes them differently ("Floral Frutal",
    /// "floral-frutal", "Floral frutal.", "Ambarado–Amaderado"): ignores case, accents, hyphens and dashes, and the final period.
    /// </summary>
    /// <param name="family">Family as read by <see cref="Of"/>.</param>
    /// <returns>The key, or null when there is no family.</returns>
    public static string? FamilyKeyOf(string? family)
    {
        if (string.IsNullOrWhiteSpace(family))
        {
            return null;
        }

        var lowerWithoutAccents = WithoutAccents(family).ToLowerInvariant().TrimEnd(TrailingPunctuation);
        return RepeatedSpaces().Replace(Hyphens().Replace(lowerWithoutAccents, " "), " ").Trim();
    }

    private static List<Field> FindFields(string description)
    {
        var labels = FieldLabel().Matches(description)
            .Where(label => label.Groups["prefix"].Success || label.Groups["family"].Success || IsSegmentStart(description, label.Index))
            .ToList();

        return labels.Select((label, position) => FieldAt(description, label, position + 1 < labels.Count ? labels[position + 1].Index : description.Length)).ToList();
    }

    private static Field FieldAt(string description, Match label, int nextLabelStart)
    {
        var valueStart = label.Index + label.Length;
        var segmentEnd = description.IndexOfAny(SegmentBreaks, valueStart);
        var valueEnd = segmentEnd < 0 ? nextLabelStart : Math.Min(segmentEnd, nextLabelStart);

        return new Field(KindOf(label), label.Index, valueEnd, description[valueStart..valueEnd]);
    }

    private static FieldKind KindOf(Match label)
    {
        if (label.Groups["family"].Success)
        {
            return FieldKind.Family;
        }

        return char.ToLowerInvariant(label.Groups["layer"].Value[0]) switch
        {
            's' => FieldKind.TopNotes,
            'c' => FieldKind.HeartNotes,
            _ => FieldKind.BaseNotes,
        };
    }

    private static bool IsSegmentStart(string text, int index)
    {
        var position = index - 1;
        while (position >= 0 && text[position] is ' ' or '\t')
        {
            position--;
        }

        return position < 0 || SegmentBreaks.Contains(text[position]);
    }

    private static string? FamilyOf(string value)
    {
        var family = value.Trim().TrimEnd(TrailingPunctuation);
        return family.Length == 0 ? null : Capitalized(family);
    }

    private static IReadOnlyList<string> FirstNotesOf(List<Field> fields, FieldKind kind) =>
        fields.Where(field => field.Kind == kind).Select(field => NotesOf(field.Value)).FirstOrDefault(notes => notes.Count > 0) ?? [];

    private static IReadOnlyList<string> NotesOf(string value)
    {
        var truncation = Truncation().Match(value);
        var isLastNoteCut = truncation.Success && !truncation.Groups["comma"].Success;
        var complete = truncation.Success ? value[..truncation.Index] : value;
        var withoutExplanation = Explanation().Split(complete, 2)[0].Trim().TrimEnd(TrailingPunctuation);

        var notes = SplitLastPartOfList(SplitOutsideParentheses(withoutExplanation).ToList())
            .Select(note => note.Trim().TrimEnd(TrailingPunctuation))
            .Where(note => note.Length > 0)
            .ToList();
        if (isLastNoteCut && notes.Count > 0)
        {
            notes.RemoveAt(notes.Count - 1);
        }

        return notes.Select(Capitalized).ToList();
    }

    private static IEnumerable<string> SplitLastPartOfList(List<string> parts)
    {
        if (parts.Count < 2)
        {
            return parts;
        }

        return parts[..^1].Concat(NoteJoiner().Split(parts[^1]));
    }

    private static IEnumerable<string> SplitOutsideParentheses(string text)
    {
        var depth = 0;
        var start = 0;
        for (var index = 0; index < text.Length; index++)
        {
            depth += text[index] switch { '(' => 1, ')' when depth > 0 => -1, _ => 0 };
            if (text[index] == ',' && depth == 0)
            {
                yield return text[start..index];
                start = index + 1;
            }
        }

        yield return text[start..];
    }

    private static string RemoveFields(string description, List<Field> fields)
    {
        var builder = new StringBuilder(description.Length);
        var position = 0;
        foreach (var field in fields)
        {
            builder.Append(description, position, field.Start - position);
            position = field.End;
        }

        return builder.Append(description, position, description.Length - position).ToString();
    }

    private static string CleanDescription(string text)
    {
        var lines = DetailsHeading().Replace(text, string.Empty)
            .Replace(Bullet, LineBreak)
            .Split(LineBreak)
            .Select(line => line.Trim())
            .Where(line => line.Length > 0 && !LeftoverHeading().IsMatch(line));

        return string.Join(LineSeparator, lines);
    }

    private static string Capitalized(string text) =>
        string.Concat(text[..1].ToUpper(CultureInfo.InvariantCulture), text[1..]);

    private static string WithoutAccents(string text)
    {
        var letters = text.Normalize(NormalizationForm.FormD)
            .Where(character => CharUnicodeInfo.GetUnicodeCategory(character) != UnicodeCategory.NonSpacingMark);
        return string.Concat(letters).Normalize(NormalizationForm.FormC);
    }

    [GeneratedRegex(@"\b(?:(?<family>familia\s+olfativa)|(?<prefix>notas?\s+de\s+)?(?<layer>salida|coraz[oó]n|fondo))\s*:", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant)]
    private static partial Regex FieldLabel();

    [GeneratedRegex(@"(?<comma>,)?\s*(?:\.{3}|…)\s*$")]
    private static partial Regex Truncation();

    [GeneratedRegex(
        @"\s+[—–-]\s|,\s*(?:\w+(?:ando|endo)|para)\b|,?\s+que\s|\s+(?:aportan?|crean?|ofrecen?|forman?|brindan?|añaden?|evocan?|presentan?|resaltan?|envuelven?|combinan?|proporcionan?|despliegan?|dan|da)\s",
        RegexOptions.IgnoreCase | RegexOptions.CultureInvariant)]
    private static partial Regex Explanation();

    [GeneratedRegex(@"\s+y\s+", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant)]
    private static partial Regex NoteJoiner();

    [GeneratedRegex(@"detalles\s+del\s+producto\s*:?", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant)]
    private static partial Regex DetailsHeading();

    [GeneratedRegex(@"^(?:notas(?:\s+olfativas)?(?:\s+principales)?\s*:?|notas?\s+de\s*(?:\.{3}|…)?)$", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant)]
    private static partial Regex LeftoverHeading();

    [GeneratedRegex(@"\s{2,}")]
    private static partial Regex RepeatedSpaces();

    [GeneratedRegex(@"[-–—]")]
    private static partial Regex Hyphens();

    private enum FieldKind
    {
        Family,
        TopNotes,
        HeartNotes,
        BaseNotes,
    }

    private readonly record struct Field(FieldKind Kind, int Start, int End, string Value);
}
