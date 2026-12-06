import { useEffect, useState } from "react";

import PageWrapper from "../../ui/page-wrapper";
import { useDelete, useGet } from "../../hooks/use-https";
import {
  DELETE_CONNECTION,
  GET_CONNECTIONS,
} from "../../constants/api-endpoints";
import { useAuthContext } from "../../store";
import CreateModal from "./create-modal";
import Card from "../../ui/card";
import { CustomerResponse, Connection } from "./typings";
import Button from "../../ui/button";
import EmptyView from "../../ui/empty";
import { STRINGS } from "./helpers";
import { getConnectionIcon } from "./icons";

const Connections = () => {
  const { id, username: authUsername } = useAuthContext();
  const [editing, setEditing] = useState<Connection | null>(null);

  const {
    data: customers,
    execute: getConnections,
    loading,
  } = useGet<CustomerResponse[]>(GET_CONNECTIONS.replace(":id", id));

  const {
    execute: deleteConnection,
    error: deletionError,
    success: deletionSuccess,
    loading: isDeleting,
  } = useDelete(DELETE_CONNECTION, {
    lazy: true,
    sendAuthToken: true,
  });

  const handleConnectionDeletion = (id: string) => {
    deleteConnection(DELETE_CONNECTION.replace(":id", id));
  };

  useEffect(() => {
    if (!deletionError && deletionSuccess) {
      getConnections();
    }
  }, [deletionError, deletionSuccess]);

  const profileUsername = customers?.[0]?.userId
    ? customers[0].userId.username ?? ""
    : authUsername;

  return (
    <PageWrapper isLoading={loading}>
      <CreateModal
        onSuccess={getConnections}
        username={profileUsername}
      ></CreateModal>

      {editing && <CreateModal key={editing._id} connection={editing} onClose={() => setEditing(null)} onSuccess={getConnections} />}

      {(customers?.[0]?.connections ?? []).map((connection) => {
        return (
          <Card key={connection._id} padding="md">
            <p className="fw-medium mb-1 text-break"><i aria-hidden="true" className={`${getConnectionIcon(connection.iconName, connection.url)} me-2`} />{connection.name}</p>
            <p className="text-break mb-1">{connection.url}</p>
            {connection?.description && (
              <p className="text-break">{connection.description}</p>
            )}
            <Button mode="secondary" size="sm" icon="edit" onClick={() => setEditing(connection)}>Edit</Button>{" "}
            <Button
              mode="danger"
              size="sm"
              icon="trash"
              disabled={isDeleting}
              onClick={() => handleConnectionDeletion(connection._id)}
            >
              {STRINGS.connections.action.delete.button.label}
            </Button>
          </Card>
        );
      })}

      {(customers?.[0]?.connections ?? []).length === 0 && (
        <EmptyView
          icon="link"
          iconSize={48}
          title={STRINGS.connections.empty_state.title}
          subTitle={STRINGS.connections.empty_state.sub_title}
        ></EmptyView>
      )}
    </PageWrapper>
  );
};

export default Connections;
