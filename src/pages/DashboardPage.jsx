import React, { useCallback, useEffect, useState } from 'react';
import { getCurrentUser } from '../api/authApi';
import { extractApiError } from '../api/axiosClient';
import {
  createStudent,
  deleteStudent,
  filterStudentsOlderThan,
  findStudentByEmail,
  getStudents,
  searchStudentsByName,
  updateStudent,
} from '../api/studentsApi';
import AlertBanner from '../components/AlertBanner';
import DeleteConfirmModal from '../components/DeleteConfirmModal';
import Navbar from '../components/Navbar';
import SearchFilterBar from '../components/SearchFilterBar';
import StudentModal from '../components/StudentModal';
import StudentsTable from '../components/StudentsTable';
import { useScrollReveal } from '../hooks/useScrollReveal';

export default function DashboardPage() {
  const [user, setUser] = useState(null);
  const [userLoading, setUserLoading] = useState(true);

  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(10);
  const [sort, setSort] = useState('id,asc');
  const [pageInfo, setPageInfo] = useState({
    totalElements: 0,
    totalPages: 0,
    number: 0,
    first: true,
    last: true,
  });

  const [activeFilter, setActiveFilter] = useState(null);
  const [bannerError, setBannerError] = useState('');
  const [bannerSuccess, setBannerSuccess] = useState('');

  const [modalState, setModalState] = useState({
    isOpen: false,
    mode: 'create',
    student: null,
  });
  const [modalSubmitting, setModalSubmitting] = useState(false);
  const [modalError, setModalError] = useState('');

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  const headerReveal = useScrollReveal();
  const filterReveal = useScrollReveal();
  const tableReveal = useScrollReveal();

  useEffect(() => {
    let active = true;
    setUserLoading(true);
    getCurrentUser()
      .then((profile) => {
        if (active) setUser(profile);
      })
      .catch((err) => {
        if (active && err.response?.status !== 401) {
          setBannerError(extractApiError(err, 'Unable to load user profile.'));
        }
      })
      .finally(() => {
        if (active) setUserLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const loadPaginatedStudents = useCallback(
    async (targetPage = page, targetSize = size, targetSort = sort) => {
      setLoading(true);
      setBannerError('');
      try {
        const data = await getStudents({
          page: targetPage,
          size: targetSize,
          sort: targetSort,
        });
        setStudents(Array.isArray(data?.content) ? data.content : []);
        setPageInfo({
          totalElements: data?.totalElements ?? 0,
          totalPages: data?.totalPages ?? 0,
          number: data?.number ?? targetPage,
          first: Boolean(data?.first),
          last: Boolean(data?.last),
        });
      } catch (err) {
        if (err.response?.status !== 401) {
          setBannerError(extractApiError(err, 'Failed to fetch student records.'));
        }
      } finally {
        setLoading(false);
      }
    },
    [page, size, sort]
  );

  const runFilteredQuery = useCallback(async (filter) => {
    setLoading(true);
    setBannerError('');
    try {
      let result = [];
      if (filter.mode === 'name') {
        const list = await searchStudentsByName(filter.value);
        result = Array.isArray(list) ? list : [];
      } else if (filter.mode === 'email') {
        const single = await findStudentByEmail(filter.value);
        result = single ? [single] : [];
      } else if (filter.mode === 'age') {
        const list = await filterStudentsOlderThan(filter.value);
        result = Array.isArray(list) ? list : [];
      }
      setStudents(result);
    } catch (err) {
      if (err.response?.status === 404) {
        setStudents([]);
        setBannerError(extractApiError(err, 'No matching student found (404).'));
      } else if (err.response?.status !== 401) {
        setBannerError(extractApiError(err, 'Failed to apply filter.'));
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (activeFilter) {
      runFilteredQuery(activeFilter);
    } else {
      loadPaginatedStudents(page, size, sort);
    }
  }, [activeFilter, page, size, sort, loadPaginatedStudents, runFilteredQuery]);

  const handleApplyFilter = (filter) => {
    setBannerSuccess('');
    setActiveFilter(filter);
  };

  const handleResetFilter = () => {
    setBannerError('');
    setBannerSuccess('');
    setPage(0);
    setActiveFilter(null);
  };

  const handleSortChange = (nextSort) => {
    setPage(0);
    setSort(nextSort);
  };

  const handlePageSizeChange = (nextSize) => {
    setPage(0);
    setSize(nextSize);
  };

  const openCreateModal = () => {
    setModalError('');
    setModalState({ isOpen: true, mode: 'create', student: null });
  };

  const openEditModal = (student) => {
    setModalError('');
    setModalState({ isOpen: true, mode: 'edit', student });
  };

  const closeStudentModal = () => {
    if (modalSubmitting) return;
    setModalState({ isOpen: false, mode: 'create', student: null });
    setModalError('');
  };

  const handleStudentSubmit = async (payload) => {
    setModalSubmitting(true);
    setModalError('');
    setBannerSuccess('');

    try {
      if (modalState.mode === 'edit' && modalState.student) {
        const updated = await updateStudent(modalState.student.id, payload);
        setBannerSuccess(`Updated student "${updated?.name || payload.name}".`);
      } else {
        const created = await createStudent(payload);
        setBannerSuccess(`Added student "${created?.name || payload.name}".`);
      }
      setModalState({ isOpen: false, mode: 'create', student: null });

      if (activeFilter) {
        await runFilteredQuery(activeFilter);
      } else {
        await loadPaginatedStudents(page, size, sort);
      }
    } catch (err) {
      setModalError(extractApiError(err, 'Unable to save student record.'));
    } finally {
      setModalSubmitting(false);
    }
  };

  const openDeleteModal = (student) => {
    setDeleteError('');
    setDeleteTarget(student);
  };

  const closeDeleteModal = () => {
    if (deleting) return;
    setDeleteTarget(null);
    setDeleteError('');
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setDeleteError('');
    setBannerSuccess('');

    try {
      await deleteStudent(deleteTarget.id);
      const deletedName = deleteTarget.name;
      setDeleteTarget(null);
      setBannerSuccess(`Removed student "${deletedName}".`);

      if (activeFilter) {
        await runFilteredQuery(activeFilter);
      } else {
        const nextPage = students.length === 1 && page > 0 ? page - 1 : page;
        if (nextPage !== page) {
          setPage(nextPage);
        } else {
          await loadPaginatedStudents(nextPage, size, sort);
        }
      }
    } catch (err) {
      setDeleteError(extractApiError(err, 'Unable to delete student record.'));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-stone-900">
      <Navbar user={user} userLoading={userLoading} />

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6 sm:py-10">
        {/* Header & Quick Stats Strip */}
        <section
          ref={headerReveal.ref}
          className={`reveal ${headerReveal.isVisible ? 'is-visible' : ''} flex flex-col gap-5 border-b border-stone-200 pb-6 sm:flex-row sm:items-end sm:justify-between`}
        >
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-stone-500">
              Roster Overview
            </p>
            <h1 className="mt-1.5 text-2xl font-semibold tracking-tight text-stone-900 sm:text-3xl">
              Students
            </h1>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <div className="inline-flex items-baseline gap-2 rounded-md border border-stone-200 bg-white px-3 py-1.5">
                <span className="text-xs font-medium text-stone-600">Total Students</span>
                <span className="font-mono text-sm font-semibold tabular-nums text-stone-900">
                  {pageInfo.totalElements}
                </span>
              </div>
              {activeFilter && (
                <div className="inline-flex items-baseline gap-2 rounded-md border border-stone-200 bg-[#F5F0EB] px-3 py-1.5">
                  <span className="text-xs font-medium text-stone-700">Matching</span>
                  <span className="font-mono text-sm font-semibold tabular-nums text-[#9A3412]">
                    {students.length}
                  </span>
                </div>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center justify-center rounded-md bg-[#C2410C] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#9A3412]"
          >
            + Add Student
          </button>
        </section>

        {/* Inline Alerts */}
        {(bannerError || bannerSuccess) && (
          <div className="space-y-3">
            <AlertBanner
              variant="error"
              message={bannerError}
              onDismiss={() => setBannerError('')}
            />
            <AlertBanner
              variant="success"
              message={bannerSuccess}
              onDismiss={() => setBannerSuccess('')}
            />
          </div>
        )}

        {/* Search & Filter Bar */}
        <section
          ref={filterReveal.ref}
          className={`reveal ${filterReveal.isVisible ? 'is-visible' : ''}`}
        >
          <SearchFilterBar
            activeFilter={activeFilter}
            onApplyFilter={handleApplyFilter}
            onReset={handleResetFilter}
            loading={loading}
          />
        </section>

        {/* Students Data Table */}
        <section
          ref={tableReveal.ref}
          className={`reveal ${tableReveal.isVisible ? 'is-visible' : ''}`}
        >
          <StudentsTable
            students={students}
            loading={loading}
            isFiltered={Boolean(activeFilter)}
            pageInfo={pageInfo}
            sort={sort}
            pageSize={size}
            onSortChange={handleSortChange}
            onPageChange={setPage}
            onPageSizeChange={handlePageSizeChange}
            onEdit={openEditModal}
            onDelete={openDeleteModal}
          />
        </section>
      </main>

      <StudentModal
        isOpen={modalState.isOpen}
        mode={modalState.mode}
        initialStudent={modalState.student}
        onClose={closeStudentModal}
        onSubmit={handleStudentSubmit}
        submitting={modalSubmitting}
        serverError={modalError}
      />

      <DeleteConfirmModal
        student={deleteTarget}
        onClose={closeDeleteModal}
        onConfirm={handleConfirmDelete}
        deleting={deleting}
        error={deleteError}
      />
    </div>
  );
}
