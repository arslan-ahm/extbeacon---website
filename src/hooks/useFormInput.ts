'use client';

import { type ChangeEvent, type FocusEvent, type FormEvent, useState } from 'react';

type FieldElement = HTMLInputElement | HTMLTextAreaElement;

export function useFormInput(initialValue = '') {
  const [value, setValue] = useState(initialValue);
  const [error, setError] = useState<string | undefined>();
  const [isDirty, setIsDirty] = useState(false);

  const onChange = (event: ChangeEvent<FieldElement>) => {
    setValue(event.target.value);
    setIsDirty(true);

    // Resolve errors as soon as input becomes valid
    if (error && event.target.checkValidity()) {
      setError(undefined);
    }
  };

  const onInvalid = (event: FormEvent<FieldElement>) => {
    // Prevent native errors appearing
    event.preventDefault();
    setError(event.currentTarget.validationMessage);
  };

  const onBlur = (event: FocusEvent<FieldElement>) => {
    // Only validate when the user has made a change
    if (isDirty) {
      event.target.checkValidity();
    }
  };

  return { value, error, onChange, onBlur, onInvalid };
}
