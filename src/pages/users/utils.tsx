import { ReactNode } from "react";
import Avatar from "../../ui/avatar";
import { User } from "../../types/commons";

const EMPTY_FIELD_LABEL = "-";

export const constructUsersTableData = (combinedUserList: User[]) => {
  const labels = ["Avatar", "Name", "Email", "User id", "Role"];

  const adminList = combinedUserList.filter((user) => user.isAdmin);
  const userList = combinedUserList.filter((user) => !user.isAdmin);

  const sortedUserList = [...adminList, ...userList];

  const values: ReactNode[][] = (sortedUserList ?? []).map((user) => {
    return [
      <Avatar
        key={`avatar-${user._id}`}
        src={user.profileImage}
        name={user.name || user.email}
        size="sm"
      />,
      user.name ?? EMPTY_FIELD_LABEL,
      user.email,
      user._id,
      user.isAdmin ? "Admin" : "User",
    ];
  });

  return {
    labels,
    values,
  };
};
