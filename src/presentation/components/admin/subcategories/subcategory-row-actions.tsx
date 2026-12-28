'use client';

import Link from 'next/link';
import { useActionState, type FormEvent } from 'react';
import { interpolate } from '@/i18n/format';
import { useI18n } from '@/presentation/i18n/client';
import type { SubcategoryRowActionState } from '@/presentation/actions/subcategory-action-state';
import {
  deleteSubcategoryAction,
  toggleSubcategoryStatusAction,
} from '@/presentation/actions/subcategory-actions';
import { AlertIcon, PencilIcon, PowerIcon, TrashIcon } from '../icons';

const INITIAL_STATE: SubcategoryRowActionState = { status: 'idle' };

const ACTION_BUTTON_CLASS =
  'inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60';

interface SubcategoryRowActionsProps {
  readonly subcategoryId: string;
  readonly subcategoryName: string;
  readonly isActive: boolean;
  readonly layout?: 'table' | 'card';
}

export function SubcategoryRowActions({
  subcategoryId,
  subcategoryName,
  isActive,
  layout = 'table',
}: SubcategoryRowActionsProps) {
  const { t } = useI18n();
  const copy = t.admin.common;
  const [statusState, statusAction, statusPending] = useActionState(
    toggleSubcategoryStatusAction,
    INITIAL_STATE,
  );
  const [deleteState, deleteAction, deletePending] = useActionState(
    deleteSubcategoryAction,
    INITIAL_STATE,
  );

  function handleStatusSubmit(event: FormEvent<HTMLFormElement>) {
    if (!isActive) {
      return;
    }

    const confirmed = window.confirm(
      interpolate(copy.confirmDeactivate, { name: subcategoryName }),
    );

    if (!confirmed) {
      event.preventDefault();
    }
  }

  function handleDeleteSubmit(event: FormEvent<HTMLFormElement>) {
    const confirmed = window.confirm(
      interpolate(copy.confirmDelete, { name: subcategoryName }),
    );

    if (!confirmed) {
      event.preventDefault();
    }
  }

  return (
    <div className={layout === 'card' ? 'space-y-3' : 'space-y-2'}>
      <div className="flex flex-wrap items-center gap-2">
        <Link
          href={`/admin/subcategories/${subcategoryId}/edit`}
          className={`${ACTION_BUTTON_CLASS} border-stone-200 bg-white text-slate-700 hover:border-orange-300 hover:bg-orange-50 hover:text-orange-800`}
        >
          <PencilIcon className="size-3.5" />
          {copy.edit}
        </Link>

        <form action={statusAction} onSubmit={handleStatusSubmit}>
          <input type="hidden" name="id" value={subcategoryId} />
          <button
            type="submit"
            disabled={statusPending || deletePending}
            className={`${ACTION_BUTTON_CLASS} ${
              isActive
                ? 'border-stone-200 bg-white text-slate-700 hover:border-amber-300 hover:bg-amber-50 hover:text-amber-800'
                : 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:border-emerald-300 hover:bg-emerald-100'
            }`}
          >
            <PowerIcon className="size-3.5" />
            {statusPending
              ? copy.updating
              : isActive
                ? copy.deactivate
                : copy.activate}
          </button>
        </form>

        <form action={deleteAction} onSubmit={handleDeleteSubmit}>
          <input type="hidden" name="id" value={subcategoryId} />
          <button
            type="submit"
            disabled={deletePending || statusPending}
            className={`${ACTION_BUTTON_CLASS} border-red-200 bg-white text-red-700 hover:border-red-300 hover:bg-red-50`}
          >
            <TrashIcon className="size-3.5" />
            {deletePending ? copy.deleting : copy.delete}
          </button>
        </form>
      </div>

      {statusState.status === 'error' && statusState.message ? (
        <p
          role="alert"
          className="flex max-w-md items-start gap-1.5 text-xs leading-5 text-red-700"
        >
          <AlertIcon className="mt-0.5 size-3.5 shrink-0" />
          <span>{statusState.message}</span>
        </p>
      ) : null}

      {deleteState.status === 'error' && deleteState.message ? (
        <p
          role="alert"
          className="flex max-w-md items-start gap-1.5 text-xs leading-5 text-red-700"
        >
          <AlertIcon className="mt-0.5 size-3.5 shrink-0" />
          <span>{deleteState.message}</span>
        </p>
      ) : null}
    </div>
  );
}
