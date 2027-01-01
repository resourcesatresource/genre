import { useState, useEffect, useCallback } from "react";
import { isArray } from "lodash";

import { useGet, useDelete } from "../../hooks/use-https";
import Loader from "../../ui/loader";
import { DELETE_GENRE, GET_GENRES } from "../../constants/api-endpoints";
import ErrorView from "../../components/ErrorView";
import { Link } from "react-router-dom";
import { useUser } from "../../services/user";
import { useAuthContext } from "../../store";
import { useToast } from "../../hooks/use-toast";
import Button from "../../ui/button";
import { ErrorField, STRINGS } from "./helpers";
import EditModal from "./edit-modal";
import GenreDetailsSheet from "./genre-details-sheet";
import Portal from "../../ui/styled-component/portal";
import Icon from "../../ui/icon";
import { getConnectProfileUrl } from "../../helpers/utils";
import { Skeleton } from "@/components/ui/skeleton";

const Home = () => {
  const { id, isAdmin, isAuthenticated: signedIn } = useAuthContext();
  const { verificationGate } = useUser();
  const isAuthenticated = signedIn && !verificationGate;
  const { openToast } = useToast();
  const [isEditModalVisible, setIsEditModalVisible] = useState(false);
  const [genres, setGenres] = useState([]);
  const [selectedGenre, setSelectedGenre] = useState(null);
  const closeGenreDetails = useCallback(() => setSelectedGenre(null), []);
  const [editData, setEditData] = useState({
    id: "",
    name: "",
  });
  const [recentlyAlteredItem, setRecentlyAlteredItem] = useState({
    delete: "",
  });

  const [errors, setErrors] = useState({
    deleteError: "",
    getError: "",
  });

  const { data, error, loading, serverIdle, execute } = useGet(GET_GENRES, {
    sendAuthToken: false,
  });

  const {
    error: deleteError,
    execute: deleteGenre,
    loading: deleteGenreLoading,
    success,
  } = useDelete(DELETE_GENRE, {
    sendAuthToken: true,
    lazy: true,
  });

  const setErrorField = (field, value = "") => {
    setErrors((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  useEffect(() => {
    if (error) {
      setErrorField(ErrorField.getError, error);
    }

    if (data && !error && isArray(data)) {
      const sortedData = data.sort((a, b) => {
        if (a?.authorId === id) return -1;
        if (b?.authorId === id) return 1;
        return 0;
      });

      setGenres(sortedData);
    }
  }, [data, error]);

  useEffect(() => {
    if (deleteError) {
      setErrorField(ErrorField.deleteError, deleteError);
    }

    if (!deleteError && success) {
      openToast(
        STRINGS.page.deletionSuccessMessage.replace(
          "{{deletedItem}}",
          recentlyAlteredItem.delete
        ),
        "error"
      );
      execute();
    }
  }, [success, deleteError]);

  const handleDelete = (id, name = "") => {
    setErrorField(ErrorField.deleteError);

    setRecentlyAlteredItem((prev) => ({
      ...prev,
      delete: name,
    }));

    deleteGenre(DELETE_GENRE.replace(":id", id));
  };

  const openEditModal = (id = "", name = "") => {
    if (!id) {
      return;
    }

    setEditData({
      id,
      name,
    });
    setIsEditModalVisible(true);
  };

  return (
    <div className="container mt-2 mb-5">
      {selectedGenre && (
        <GenreDetailsSheet genre={selectedGenre} onClose={closeGenreDetails} />
      )}
      <EditModal
        data={editData}
        isVisible={isEditModalVisible}
        setIsVisible={setIsEditModalVisible}
        onSuccess={execute}
      />

      <h1>{STRINGS.page.title}</h1>
      {verificationGate && <Link to="/me">Verify your email to access your account</Link>}
      <p>{STRINGS.page.subTitle}</p>
      {isAuthenticated && <p>Only the author can edit a genre. Authors and admins can delete it.</p>}

      <ErrorView error={serverIdle} mode="default" marginBottom="md">
        <p className="d-flex align-items-center justify-content-center mb-2 text-center">
          {STRINGS.errors.serverIdle}
        </p>
      </ErrorView>

      <ErrorView
        mode="danger"
        error={errors.deleteError}
        marginBottom="sm"
      ></ErrorView>

      <ErrorView
        mode="danger"
        error={errors.getError}
        marginBottom="sm"
      ></ErrorView>

      <Portal isVisible={loading || deleteGenreLoading}>
        <Loader isLoading={loading || deleteGenreLoading} />
      </Portal>

      {genres.length === 0 &&
        Array.from({ length: 10 }).map((_, index) => (
          <div key={index} className="tw:space-x-4 tw:space-y-2 tw:my-2">
            <Skeleton className="tw:h-4 tw:w-full" />
            <Skeleton className="tw:h-4 tw:w-[200px]" />
          </div>
        ))}

      {genres.map((genre) => (
        <ul
          key={genre._id}
          className="list-group list-group-horizontal mb-2"
          style={{
            boxShadow:
              "var(--app-list-shadow, 0 2px 4px 0 rgba(0, 0, 0, 0.1), 0 3px 10px 0 rgba(0, 0, 0, 0.095))",
          }}
        >
          <li
            className={`list-group-item flex-fill min-w-0 d-flex align-items-center justify-content-${
              isAuthenticated ? "start" : "center"
            }`}
          >
            <div className={`min-w-0 text-break ${isAuthenticated ? "" : "text-center"}`}>
              <button type="button" className="btn btn-link p-0 fw-bold text-start" onClick={() => setSelectedGenre(genre)} aria-label={`View details for ${genre.name}`}>{genre.name}</button>
              {genre?.authorId && (
                <div className="d-flex align-items-center justify-content-center justify-content-md-start flex-wrap">
                  <Icon name="user-edit" marginRight="sm"></Icon>
                  <a href={getConnectProfileUrl(genre.authorId)} className="text-break">
                    <i>{genre?.authorName ?? "Visit Profile"}</i>
                  </a>
                </div>
              )}
            </div>
          </li>

          {isAuthenticated && id === genre?.authorId && (
            <li className="list-group-item d-flex align-items-center justify-content-center">
              <Button
                mode="warning"
                icon="pen-to-square"
                onClick={() => openEditModal(genre?._id, genre?.name)}
              ></Button>
            </li>
          )}

          {isAuthenticated && (
            <>
              {id === genre?.authorId || isAdmin ? (
                <li className="list-group-item d-flex align-items-center justify-content-center">
                  <Button
                    mode="danger"
                    icon="trash"
                    onClick={() => handleDelete(genre?._id, genre?.name)}
                    disabled={deleteGenreLoading}
                  ></Button>
                </li>
              ) : (
                <li className="list-group-item d-flex align-items-center justify-content-center">
                  <Button mode="danger" icon="ban" disabled></Button>
                </li>
              )}
            </>
          )}
        </ul>
      ))}
    </div>
  );
};

export default Home;
