import { FaDownload, FaSearch } from "react-icons/fa";

export const router = {
  media: {
    route: [
      {
        id: "1",
        route: "/",
        name: "telegram",
      },
      {
        id: "2",
        route: "/social",
        name: "social",
      },
    ],
    label: "medias saver",
    icon: <FaDownload />,
  },

  pilot: {
    route: [{ id: "1", route: "/add-account", name: "thêm tài khoản" }],
    label: "pilot action",
    icon: <FaSearch />,
  },
};
