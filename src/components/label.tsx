export type LabelType = { value: string; htmlFor?: string; required?: boolean };

export const Label = ({ value, htmlFor }: LabelType) => {
  return (
    <label htmlFor={htmlFor} className="text-sm text-muted">
      {value}
    </label>
  );
};
