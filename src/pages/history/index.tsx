import React, { useEffect, useState } from "react";
import {
  Box,
  Container,
  Text,
  VStack,
  HStack,
  IconButton,
  Icon,
  Badge,
  Spinner,
  Center,
  useToast
} from "@chakra-ui/react";
import { FaChevronLeft, FaChevronRight, FaCalendarAlt, FaUtensils, FaTrash } from "react-icons/fa";
import { MobileMenu } from "@/components/common/Navigation/MobileMenu";
import { motion } from "framer-motion";

const MotionBox = motion(Box);

const glassVariant = {
  bg: "rgba(255, 255, 255, 0.08)",
  backdropFilter: "blur(16px) saturate(180%)",
  WebkitBackdropFilter: "blur(16px) saturate(180%)",
  border: "1px solid rgba(255, 255, 255, 0.15)",
  borderRadius: "24px",
  boxShadow: "0 8px 32px 0 rgba(0, 0, 0, 0.3)",
};

const History = () => {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [meals, setMeals] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const toast = useToast();

  const formatDateForApi = (date: Date) => {
    // Pobieramy dane w lokalnej strefie czasowej urządzenia
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  const formatDateForDisplay = (date: Date) => {
    return date.toLocaleDateString("pl-PL", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const changeDay = (days: number) => {
    const newDate = new Date(selectedDate);
    newDate.setDate(newDate.getDate() + days);
    setSelectedDate(newDate);
  };

  const animatedBg = {
    background: `
      radial-gradient(ellipse at 50% 50%, rgba(255, 255, 255, 0.1) 0%, rgba(255, 255, 255, 0) 100%), 
      radial-gradient(ellipse at 70% 60%, #c3e060 0%, rgba(195, 224, 96, 0) 90%), 
      radial-gradient(ellipse at 30% 30%, #c3e060 0%, rgba(195, 224, 96, 0) 60%), 
      radial-gradient(ellipse at bottom left, #00a3cb 0%, rgba(0, 163, 203, 0) 70%), 
      linear-gradient(135deg, rgba(18, 46, 119, 0) 0%, rgba(18, 46, 119, 0) 75%, #122e77 100%), 
      linear-gradient(to right, #625793 0%, #d55d64 35%, #e49129 65%, #c0671c 100%)
    `,
    backgroundBlendMode: "lighten,saturation,screen,color,color-dodge,multiply",
  };

  // POBIERANIE HISTORII
  useEffect(() => {
    const fetchHistory = async () => {
      setIsLoading(true);
      const token = localStorage.getItem("token");
      const targetDate = formatDateForApi(selectedDate);

      try {
        const res = await fetch(`http://localhost:8000/records/?record_date=${targetDate}`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (res.ok) {
          const data = await res.json();
          setMeals(Array.isArray(data) ? data : data.items || []);
        } else if (res.status === 404) {
          setMeals([]); // Brak rekordów na dany dzień
        } else {
          setMeals([]);
        }
      } catch (error) {
        console.error("Błąd pobierania historii:", error);
        setMeals([]);
      } finally {
        setIsLoading(false);
      }
    };

    void fetchHistory();
  }, [selectedDate]);

  // USUWANIE REKORDU
  const handleDelete = async (recordId: number) => {
    const token = localStorage.getItem("token");
    if (!token) return;

    try {
      const res = await fetch(`http://localhost:8000/records/${recordId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.ok) {
        // Usuwamy z lokalnego stanu, by zniknęło od razu
        setMeals((prevMeals) => prevMeals.filter((meal) => meal.record_id !== recordId));

        toast({
          title: "Usunięto produkt",
          status: "success",
          duration: 2000,
          isClosable: true,
          position: "top",
        });
      } else {
        toast({
          title: "Błąd podczas usuwania",
          status: "error",
          duration: 2000,
          isClosable: true,
          position: "top",
        });
      }
    } catch (error) {
      console.error("Błąd sieci:", error);
      toast({
        title: "Błąd połączenia",
        status: "error",
        duration: 2000,
        isClosable: true,
        position: "top",
      });
    }
  };

  return (
    <Box minH="100vh" position="relative" overflow="hidden" bg="#0f0c29">
      {/* TWOJE ANIMOWANE TŁO Z INDEX.TSX */}
      <MotionBox
        position="fixed"
        top="-10%"
        left="-10%"
        w="120vw"
        h="120vh"
        zIndex={0}
        filter="blur(60px)"
        opacity={0.6}
        {...animatedBg}
        animate={{ x: [-20, 20, -20], y: [-20, 30, -20], rotate: [0, 5, 0] }}
        transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
      />
      <Container maxW="container.md" position="relative" zIndex={1}>

        {/* NAGŁÓWEK I WYBÓR DATY */}
        <MotionBox
          {...glassVariant}
          p={5}
          mb={6}
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <HStack justify="space-between" align="center">
            <IconButton
              aria-label="Poprzedni dzień"
              icon={<FaChevronLeft />}
              variant="ghost"
              color="white"
              onClick={() => changeDay(-1)}
              _hover={{ bg: "whiteAlpha.200" }}
            />

            <VStack spacing={1}>
              <HStack color="whiteAlpha.700" fontSize="sm">
                <Icon as={FaCalendarAlt} />
                <Text textTransform="uppercase" fontWeight="bold" letterSpacing="1px">
                  Historia
                </Text>
              </HStack>
              <Text color="white" fontWeight="800" fontSize="md" textTransform="capitalize">
                {formatDateForDisplay(selectedDate)}
              </Text>
            </VStack>

            <IconButton
              aria-label="Następny dzień"
              icon={<FaChevronRight />}
              variant="ghost"
              color="white"
              onClick={() => changeDay(1)}
              _hover={{ bg: "whiteAlpha.200" }}
            />
          </HStack>
        </MotionBox>

        {/* LISTA ZJEDZONYCH PRODUKTÓW */}
        {isLoading ? (
          <Center mt={20}>
            <Spinner color="white" size="xl" />
          </Center>
        ) : meals.length === 0 ? (
          <MotionBox
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            textAlign="center"
            mt={20}
            color="whiteAlpha.600"
          >
            <Icon as={FaUtensils} w={12} h={12} mb={4} opacity={0.5} />
            <Text fontSize="lg" fontWeight="bold">Brak posiłków</Text>
            <Text fontSize="sm">Wygląda na to, że tego dnia nic nie zapisano.</Text>
          </MotionBox>
        ) : (
          <VStack spacing={4} align="stretch">
            {meals.map((meal, index) => {
              // Usuwamy kombinacje z item, bo wszystko masz od razu w 'meal'
              return (
                <MotionBox
                  key={meal.record_id || index} // ZMIANA: używamy record_id
                  {...glassVariant}
                  p={4}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.1 }}
                  whileHover={{ scale: 1.02 }}
                >
                  <HStack justify="space-between">
                    {/* LEWA STRONA: Nazwa i Makro */}
                    <VStack align="start" spacing={1}>
                      <Text color="white" fontWeight="bold" fontSize="md">
                        {meal.product_name || "Nieznany produkt"} {/* ZMIANA: product_name */}
                        <Text as="span" color="whiteAlpha.500" fontSize="sm" fontWeight="normal">
                          ({Math.round(parseFloat(meal.portion_g || 0))}g)
                        </Text>
                      </Text>
                      <HStack spacing={2}>
                        <Badge colorScheme="cyan" bg="rgba(0, 229, 255, 0.2)" color="#00E5FF">
                          {/* parseFloat ratuje nas przed tymi dziwnymi długimi stringami z zerami */}
                          B: {Math.round(parseFloat(meal.proteins_g || 0))}g
                        </Badge>
                        <Badge colorScheme="orange" bg="rgba(255, 145, 0, 0.2)" color="#FF9100">
                          W: {Math.round(parseFloat(meal.sugars_g || 0))}g
                        </Badge>
                        <Badge colorScheme="pink" bg="rgba(245, 0, 87, 0.2)" color="#F50057">
                          T: {Math.round(parseFloat(meal.fat_g || 0))}g
                        </Badge>
                      </HStack>
                    </VStack>

                    {/* PRAWA STRONA: Kalorie i Usuwanie */}
                    <HStack spacing={4}>
                      <VStack align="end" justify="center" spacing={0}>
                        <Text color="white" fontWeight="900" fontSize="xl">
                          {Math.round(parseFloat(meal.energy_kcal || 0))} {/* ZMIANA: energy_kcal */}
                        </Text>
                        <Text color="whiteAlpha.500" fontSize="xs" fontWeight="bold">
                          KCAL
                        </Text>
                      </VStack>

                      <IconButton
                        aria-label="Usuń rekord"
                        icon={<FaTrash />}
                        size="sm"
                        colorScheme="red"
                        variant="ghost"
                        // ZMIANA: Przekazujemy record_id do funkcji usuwającej!
                        onClick={() => handleDelete(meal.record_id)}
                        _hover={{ bg: "whiteAlpha.200", color: "#F50057" }}
                      />
                    </HStack>

                  </HStack>
                </MotionBox>
              );
            })}
          </VStack>
        )}
      </Container>

      <MobileMenu />
    </Box>
  );
};

export default History;