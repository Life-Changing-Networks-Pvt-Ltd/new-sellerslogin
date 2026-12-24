import type { DomainCatalogue } from "@/api/domainApi";

export const emptyContact = {
  firstName: "",
  lastName: "",
  companyName: "",
  eMail: "",
  address: "",
  city: "",
  state: "",
  postalCode: "",
  country: "IN",
  phoneCountryCode: "91",
  phone: "",
};
export type DomainContact = typeof emptyContact;
export type Attributes = Record<string, string>;
const labels: Record<keyof DomainContact, string> = {
  firstName: "First name",
  lastName: "Last name",
  companyName: "Company (optional)",
  eMail: "Email address",
  address: "Street address",
  city: "City",
  state: "State / region",
  postalCode: "Postal code",
  country: "Country code",
  phoneCountryCode: "Phone country code",
  phone: "Phone number",
};
const patterns: Partial<Record<keyof DomainContact, string>> = {
  country: "[A-Za-z]{2}",
  phoneCountryCode: "[0-9]{1,4}",
  phone: "[0-9]{4,20}",
};
const fieldClass =
  "mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#7030a0] focus:ring-2 focus:ring-purple-100";

export function DomainContactForm({
  contact,
  onChange,
}: {
  contact: DomainContact;
  onChange: (contact: DomainContact) => void;
}) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {(Object.keys(labels) as (keyof DomainContact)[]).map((key) => (
        <label
          key={key}
          className={`text-sm font-medium ${key === "address" ? "sm:col-span-2" : ""}`}
        >
          {labels[key]}
          <input
            className={fieldClass}
            type={key === "eMail" ? "email" : "text"}
            required={key !== "companyName"}
            pattern={patterns[key]}
            value={contact[key]}
            onChange={(event) =>
              onChange({ ...contact, [key]: event.target.value })
            }
            autoComplete={key === "eMail" ? "email" : undefined}
          />
        </label>
      ))}
    </div>
  );
}

export function DomainAttributes({
  catalogue,
  values,
  onChange,
}: {
  catalogue: DomainCatalogue;
  values: Attributes;
  onChange: (values: Attributes) => void;
}) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {catalogue.attributes?.map((attribute) => {
        const name = attribute.name || attribute.key;
        if (!name) return null;
        const options = attribute.options || attribute.values || [];
        const required = Boolean(attribute.required || attribute.isRequired);
        return (
          <label key={name} className="text-sm font-medium">
            {attribute.label || attribute.description || name}
            {required ? " *" : ""}
            {options.length ? (
              <select
                className={fieldClass}
                required={required}
                value={values[name] || ""}
                onChange={(event) =>
                  onChange({ ...values, [name]: event.target.value })
                }
              >
                <option value="">Select an option</option>
                {options.map((option) => {
                  const value =
                    typeof option === "string"
                      ? option
                      : option.value || option.name || "";
                  return (
                    <option key={value} value={value}>
                      {typeof option === "string"
                        ? option
                        : option.label || option.name || value}
                    </option>
                  );
                })}
              </select>
            ) : (
              <input
                className={fieldClass}
                required={required}
                value={values[name] || ""}
                onChange={(event) =>
                  onChange({ ...values, [name]: event.target.value })
                }
              />
            )}
          </label>
        );
      })}
    </div>
  );
}
