import { useState, useEffect } from 'react';
import type { PostInput } from '../lib/api';

type PostFormProps = {
  initialValues?: PostInput;
  submitLabel: string;
  onSubmit: (input: PostInput) => Promise<void>;
  onCancel?: () => void;
  loading: boolean;
};

const DEFAULT_VALUES: PostInput = {
  userId: 1,
  title: '',
  body: '',
};

export default function PostForm({
  initialValues,
  submitLabel,
  onSubmit,
  onCancel,
  loading,
}: PostFormProps) {
  const [values, setValues] = useState<PostInput>(initialValues ?? DEFAULT_VALUES);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    setValues(initialValues ?? DEFAULT_VALUES);
    setFormError('');
  }, [initialValues]);

  const updateField = <K extends keyof PostInput>(key: K, value: PostInput[K]) => {
    setValues((prev) => ({ ...prev, [key]: value }));
  };

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!values.title.trim() || !values.body.trim()) {
      setFormError('Título y contenido son obligatorios.');
      return;
    }

    setFormError('');
    await onSubmit({
      ...values,
      title: values.title.trim(),
      body: values.body.trim(),
    });

    if (!initialValues) {
      setValues(DEFAULT_VALUES);
    }
  }

  return (
    <form className="panel post-form" onSubmit={handleSubmit}>
      <h3>{initialValues ? 'Editar Publicación' : 'Nueva Publicación'}</h3>
      
      <label>
        ID Usuario
        <input
          type="number"
          value={values.userId}
          onChange={(e) => updateField('userId', Number(e.target.value))}
          disabled={loading}
        />
      </label>

      <label>
        Título
        <input
          value={values.title}
          onChange={(e) => updateField('title', e.target.value)}
          disabled={loading}
          placeholder="Título del post..."
        />
      </label>

      <label>
        Contenido
        <textarea
          rows={4}
          value={values.body}
          onChange={(e) => updateField('body', e.target.value)}
          disabled={loading}
          placeholder="Escribe aquí..."
        />
      </label>

      {formError && <p className="error-text">{formError}</p>}

      <div className="button-group">
        <button type="submit" disabled={loading}>
          {loading ? 'Guardando...' : submitLabel}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} disabled={loading} className="secondary">
            Cancelar
          </button>
        )}
      </div>
    </form>
  );
}