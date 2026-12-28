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

const ACTION_BUTTON_CLASS = 'admin-action-button';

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
          className={ACTION_BUTTON_CLASS}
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
                ? 'admin-action-button-warning'
                : 'admin-action-button-success'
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
            className={`${ACTION_BUTTON_CLASS} admin-action-button-danger`}
          >
            <TrashIcon className="size-3.5" />
            {deletePending ? copy.deleting : copy.delete}
          </button>
        </form>
      </div>

      {statusState.status === 'error' && statusState.message ? (
        <p
          role="alert"
          className="flex max-w-md items-start gap-1.5 text-xs leading-5 text-[#9d3024]"
        >
          <AlertIcon className="mt-0.5 size-3.5 shrink-0" />
          <span>{statusState.message}</span>
        </p>
      ) : null}

      {deleteState.status === 'error' && deleteState.message ? (
        <p
          role="alert"
          className="flex max-w-md items-start gap-1.5 text-xs leading-5 text-[#9d3024]"
        >
          <AlertIcon className="mt-0.5 size-3.5 shrink-0" />
          <span>{deleteState.message}</span>
        </p>
      ) : null}
    </div>
  );
}
